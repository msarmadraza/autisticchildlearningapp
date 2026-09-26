param(
  [string]$BuildRoot = 'D:\CodexAndroidBuild',
  [string]$SdkRoot = $env:ANDROID_HOME,
  [string]$JavaRoot = $env:JAVA_HOME,
  [string]$Architectures = 'arm64-v8a,armeabi-v7a',
  [ValidatePattern('^[a-zA-Z0-9._-]+\.apk$')]
  [string]$ApkName = 'urdu-tracing-full.apk'
)
$ErrorActionPreference = 'Stop'
$workspaceRoot = [IO.Path]::GetFullPath((Split-Path $PSScriptRoot -Parent))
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
if (-not (Test-Path (Join-Path $workspaceRoot 'android/gradlew.bat'))) { throw 'Run npx expo prebuild --platform android --no-install first.' }
$stagingProject = Join-Path $buildRootPath 'project'
New-Item -ItemType Directory -Force -Path $stagingProject,(Join-Path $buildRootPath 'tmp') | Out-Null
$excludedDirectories = @('.git', '.expo', 'dist', 'design-review', 'docs', 'artifacts') | ForEach-Object { Join-Path $workspaceRoot $_ }
# Use full paths: excluding a bare "dist" would also drop dependency distributions.
& robocopy $workspaceRoot $stagingProject /E /XD $excludedDirectories /NFL /NDL /NJH /NJS /NP /R:1 /W:1
if ($LASTEXITCODE -ge 8) { throw "Staging failed: robocopy exit $LASTEXITCODE" }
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
  & $gradleCommand :app:assembleRelease --no-daemon --max-workers=2 --console=plain --info "-PreactNativeArchitectures=$Architectures" '-Dorg.gradle.jvmargs=-Xmx1536m -XX:MaxMetaspaceSize=768m' '-Pkotlin.compiler.execution.strategy=in-process' '-Dorg.gradle.internal.http.socketTimeout=60000' '-Dorg.gradle.internal.http.connectionTimeout=30000'
  if ($LASTEXITCODE -ne 0) { throw "Android build failed: exit $LASTEXITCODE" }
} finally { Pop-Location }
$artifactDir = Join-Path $workspaceRoot 'artifacts'
New-Item -ItemType Directory -Force -Path $artifactDir | Out-Null
$apk = Join-Path $artifactDir $ApkName
Copy-Item -LiteralPath (Join-Path $stagingProject 'android/app/build/outputs/apk/release/app-release.apk') -Destination $apk -Force
& (Join-Path $SdkRoot 'build-tools/36.0.0/apksigner.bat') verify --verbose $apk
if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed.' }
Get-FileHash -LiteralPath $apk -Algorithm SHA256
Write-Output "Installable local test APK: $apk"
