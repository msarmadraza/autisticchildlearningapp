param(
  [string]$BuildRoot = 'D:\CodexAndroidBuild',
  [string]$SdkRoot = $env:ANDROID_HOME,
  [string]$JavaRoot = $env:JAVA_HOME,
  [string]$Architectures = 'arm64-v8a,armeabi-v7a',
  [ValidatePattern('^[a-zA-Z0-9._-]+\.aab$')]
  [string]$BundleName,
  [switch]$Offline
)
$ErrorActionPreference = 'Stop'
$workspaceRoot = [IO.Path]::GetFullPath((Split-Path $PSScriptRoot -Parent))
$expoConfig = Get-Content -LiteralPath (Join-Path $workspaceRoot 'app.json') -Raw | ConvertFrom-Json
$releaseVersion = [string]$expoConfig.expo.version
$releaseCode = [int]$expoConfig.expo.android.versionCode
if (-not $BundleName) { $BundleName = "urdu-learning-for-kids-$releaseVersion.aab" }
$nativeBuild = Get-Content -LiteralPath (Join-Path $workspaceRoot 'android/app/build.gradle') -Raw
if ($nativeBuild -notmatch ('(?m)^\s*versionCode\s+{0}\s*$' -f $releaseCode) -or
    $nativeBuild -notmatch ('(?m)^\s*versionName\s+"{0}"\s*$' -f [regex]::Escape($releaseVersion))) {
  throw "app.json and android/app/build.gradle must use the same release version and version code ($releaseVersion / $releaseCode)."
}
$buildRootPath = [IO.Path]::GetFullPath($BuildRoot)
if ($buildRootPath.StartsWith($workspaceRoot, [StringComparison]::OrdinalIgnoreCase)) {
  throw 'Choose a build directory outside the workspace, with no spaces in its path.'
}
if ($buildRootPath.Contains(' ')) { throw 'Android native builds need a build directory without spaces.' }
if (-not $SdkRoot) { $SdkRoot = Join-Path $buildRootPath 'sdk' }
if (-not $JavaRoot) {
  $JavaRoot = (Get-ChildItem (Join-Path $buildRootPath 'jdk') -Directory | Select-Object -First 1).FullName
}
if (-not (Test-Path (Join-Path $JavaRoot 'bin/java.exe'))) { throw 'Set JAVA_HOME or pass -JavaRoot with a JDK 17 installation.' }
if (-not (Test-Path (Join-Path $SdkRoot 'platforms/android-36/android.jar'))) { throw 'Install Android SDK platform 36 and pass -SdkRoot.' }
if (-not (Test-Path (Join-Path $workspaceRoot 'android/keystore.properties'))) { throw 'Missing private android/keystore.properties release-signing file.' }
if (-not (Test-Path (Join-Path $workspaceRoot 'android/app/upload-keystore.jks'))) { throw 'Missing private upload keystore.' }
$stagingProject = Join-Path $buildRootPath 'project'
New-Item -ItemType Directory -Force -Path $stagingProject,(Join-Path $buildRootPath 'tmp') | Out-Null
$excludedDirectories = @('.git', '.expo', 'dist', 'design-review', 'docs', 'artifacts', 'output', 'release-secrets', 'android/build', 'android/app/build') | ForEach-Object { Join-Path $workspaceRoot $_ }
& robocopy $workspaceRoot $stagingProject /E /XD .gradle .cxx $excludedDirectories /NFL /NDL /NJH /NJS /NP /R:1 /W:1
if ($LASTEXITCODE -ge 8) { throw "Staging failed: robocopy exit $LASTEXITCODE" }
# React Native's generated autolinking cache contains absolute paths. Refresh
# it so a previous build on another drive cannot link workspace modules.
$autolinkingCache = Join-Path $stagingProject 'android/build/generated/autolinking/autolinking.json'
if (Test-Path -LiteralPath $autolinkingCache) { Remove-Item -LiteralPath $autolinkingCache -Force }
$stagedAppBuild = [IO.Path]::GetFullPath((Join-Path $stagingProject 'android/app/build'))
if (-not $stagedAppBuild.StartsWith($stagingProject, [StringComparison]::OrdinalIgnoreCase)) {
  throw 'Refusing to clean a build directory outside the staging project.'
}
if (Test-Path -LiteralPath $stagedAppBuild) {
  Remove-Item -LiteralPath $stagedAppBuild -Recurse -Force
}
$env:JAVA_HOME = $JavaRoot
$env:ANDROID_HOME = $SdkRoot
$env:GRADLE_USER_HOME = Join-Path $buildRootPath 'gradle'
$env:TEMP = Join-Path $buildRootPath 'tmp'
$env:TMP = $env:TEMP
$env:CI = '1'
$env:NODE_ENV = 'production'
$gradleCommand = Join-Path $buildRootPath 'gradle-runtime/gradle-8.14.3/bin/gradle.bat'
if (-not (Test-Path $gradleCommand)) { $gradleCommand = Join-Path $stagingProject 'android/gradlew.bat' }
Push-Location (Join-Path $stagingProject 'android')
try {
  $gradleOptions = @(
    ':app:bundleRelease', '--no-daemon', '--max-workers=2', '--console=plain',
    "-PreactNativeArchitectures=$Architectures",
    '-Dorg.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=768m',
    '-Pkotlin.compiler.execution.strategy=in-process',
    '-Dorg.gradle.internal.http.socketTimeout=60000',
    '-Dorg.gradle.internal.http.connectionTimeout=30000'
  )
  if ($Offline) { $gradleOptions += '--offline' }
  & $gradleCommand @gradleOptions
  if ($LASTEXITCODE -ne 0) { throw "Android App Bundle build failed: exit $LASTEXITCODE" }
} finally { Pop-Location }
$artifactDir = Join-Path $workspaceRoot 'artifacts'
New-Item -ItemType Directory -Force -Path $artifactDir | Out-Null
$bundle = Join-Path $artifactDir $BundleName
Copy-Item -LiteralPath (Join-Path $stagingProject 'android/app/build/outputs/bundle/release/app-release.aab') -Destination $bundle -Force
$mapping = Join-Path $stagingProject 'android/app/build/outputs/mapping/release/mapping.txt'
if (Test-Path $mapping) {
  Copy-Item -LiteralPath $mapping -Destination (Join-Path $artifactDir "mapping-$releaseVersion.txt") -Force
}
& (Join-Path $JavaRoot 'bin/jarsigner.exe') -verify -verbose -certs $bundle | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'App Bundle signature verification failed.' }
Get-FileHash -LiteralPath $bundle -Algorithm SHA256
Write-Output "Signed Google Play App Bundle: $bundle"
