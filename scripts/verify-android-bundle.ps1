param(
  [Parameter(Mandatory = $true)] [string]$BundlePath,
  [string]$BundleTool = 'D:\CodexAndroidBuild\downloads\bundletool-all-1.18.3.jar',
  [string]$JavaRoot = 'D:\CodexAndroidBuild\jdk\jdk-17.0.20.1+1',
  [string]$OutputRoot = 'output\aab-release'
)
$ErrorActionPreference = 'Stop'
$taskBundle = (Resolve-Path -LiteralPath $BundlePath).Path
$taskTool = (Resolve-Path -LiteralPath $BundleTool).Path
$taskJava = Join-Path $JavaRoot 'bin/java.exe'
$taskJarsigner = Join-Path $JavaRoot 'bin/jarsigner.exe'
$taskEvidence = [IO.Path]::GetFullPath($OutputRoot)
New-Item -ItemType Directory -Force -Path $taskEvidence | Out-Null

$taskSignature = & $taskJarsigner -verify -verbose -certs $taskBundle 2>&1
if ($LASTEXITCODE -ne 0 -or ($taskSignature -join "`n") -notmatch 'jar verified\.') {
  throw 'Bundle signature did not verify.'
}
$taskSignature | Set-Content -LiteralPath (Join-Path $taskEvidence 'signature.txt') -Encoding utf8
$taskValidation = & $taskJava -jar $taskTool validate "--bundle=$taskBundle" 2>&1
if ($LASTEXITCODE -ne 0) { throw "bundletool validation failed: $($taskValidation -join '`n')" }
$taskValidation | Set-Content -LiteralPath (Join-Path $taskEvidence 'bundletool-validation.txt') -Encoding utf8
$taskManifestText = & $taskJava -jar $taskTool dump manifest "--bundle=$taskBundle" '--module=base'
if ($LASTEXITCODE -ne 0) { throw 'Could not read the bundle manifest.' }
$taskManifestText | Set-Content -LiteralPath (Join-Path $taskEvidence 'manifest.xml') -Encoding utf8
$taskConfigText = & $taskJava -jar $taskTool dump config "--bundle=$taskBundle"
if ($LASTEXITCODE -ne 0) { throw 'Could not read the bundle configuration.' }
$taskConfigText | Set-Content -LiteralPath (Join-Path $taskEvidence 'bundle-config.json') -Encoding utf8

[xml]$taskManifest = $taskManifestText -join "`n"
$taskAndroidNamespace = 'http://schemas.android.com/apk/res/android'
$taskExpected = Get-Content -LiteralPath (Join-Path $PSScriptRoot '../app.json') -Raw | ConvertFrom-Json
$taskName = $taskManifest.manifest.GetAttribute('versionName', $taskAndroidNamespace)
$taskCode = [int]$taskManifest.manifest.GetAttribute('versionCode', $taskAndroidNamespace)
$taskPackage = $taskManifest.manifest.GetAttribute('package')
if ($taskName -ne $taskExpected.expo.version -or
    $taskCode -ne $taskExpected.expo.android.versionCode -or
    $taskPackage -ne $taskExpected.expo.android.package) {
  throw 'The compiled manifest does not match the release configuration.'
}
$taskSdk = $taskManifest.manifest.SelectSingleNode('uses-sdk')
$taskApp = $taskManifest.manifest.SelectSingleNode('application')
if ($taskApp.GetAttribute('debuggable', $taskAndroidNamespace) -eq 'true') {
  throw 'The release bundle must not be debuggable.'
}

$taskArchive = [IO.Compression.ZipFile]::OpenRead($taskBundle)
try {
  $taskEntries = @($taskArchive.Entries | Where-Object { $_.Length -gt 0 } | ForEach-Object {
    $taskGroup = if ($_.FullName -like 'BUNDLE-METADATA/*') { 'build metadata and symbols' }
      elseif ($_.FullName -like 'base/lib/*') { 'native libraries' }
      elseif ($_.FullName -like 'base/dex/*') { 'compiled Android code' }
      elseif ($_.FullName -match '(?i)\.(mp3|m4a|aac|wav|ogg|mp4|webm)$') { 'recorded audio and video' }
      elseif ($_.FullName -match '(?i)\.(webp|png|jpg|jpeg|gif)$') { 'images and illustrations' }
      elseif ($_.FullName -match '(?i)\.(ttf|otf|woff2?)$') { 'fonts' }
      elseif ($_.FullName -like 'base/assets/*') { 'JavaScript and other bundled assets' }
      else { 'Android resources and bundle metadata' }
    [pscustomobject]@{ path = $_.FullName; category = $taskGroup; bytes = $_.Length; compressedBytes = $_.CompressedLength }
  })
  $taskSecretEntries = @($taskEntries | Where-Object {
    $_.path -match '(?i)(^|/)([^/]*\.(jks|keystore)|keystore\.properties|\.env[^/]*)$'
  })
  if ($taskSecretEntries.Count) { throw 'A private signing or environment file was packaged in the bundle.' }
  $taskAbis = @($taskEntries | ForEach-Object {
    if ($_.path -match '^base/lib/([^/]+)/') { $Matches[1] }
  } | Sort-Object -Unique)
  if ($taskAbis -notcontains 'arm64-v8a') { throw 'The bundle is missing its 64-bit ARM architecture.' }
  $taskGroups = @($taskEntries | Group-Object category | ForEach-Object {
    [pscustomobject]@{
      category = $_.Name
      files = $_.Count
      compressedBytes = [long](($_.Group | Measure-Object compressedBytes -Sum).Sum)
    }
  } | Sort-Object compressedBytes -Descending)
  $taskPermissions = @($taskManifest.manifest.SelectNodes('uses-permission') | ForEach-Object {
    $_.GetAttribute('name', $taskAndroidNamespace)
  })
  $taskReport = [ordered]@{
    artifact = $taskBundle
    sha256 = (Get-FileHash -LiteralPath $taskBundle -Algorithm SHA256).Hash
    bytes = (Get-Item -LiteralPath $taskBundle).Length
    package = $taskPackage
    versionName = $taskName
    versionCode = $taskCode
    minimumApi = [int]$taskSdk.GetAttribute('minSdkVersion', $taskAndroidNamespace)
    targetApi = [int]$taskSdk.GetAttribute('targetSdkVersion', $taskAndroidNamespace)
    architectures = $taskAbis
    signatureVerified = $true
    bundletoolValidated = $true
    requests16KiBZipAlignment = (($taskConfigText -join "`n") -match 'PAGE_ALIGNMENT_16K')
    packagedPrivateFiles = $taskSecretEntries.Count
    permissions = $taskPermissions
    compressedContributors = $taskGroups
    largestEntries = @($taskEntries | Sort-Object compressedBytes -Descending | Select-Object -First 15)
    nativeRuntimeTests = 'NOT RUN: no connected Android device or configured emulator'
    pageSizeRuntimeCompatibility = 'NOT VERIFIED: ZIP alignment alone does not prove ELF or runtime compatibility'
  }
  $taskReport | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $taskEvidence 'bundle-verification.json') -Encoding utf8
} finally {
  $taskArchive.Dispose()
}
Write-Output "Verified signed bundle $taskName (code $taskCode). Evidence: $taskEvidence"
