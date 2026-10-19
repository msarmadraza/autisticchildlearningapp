#Requires -Version 7.0
<#
.SYNOPSIS
Capture a manually selected Android screen and its device/window evidence.
.DESCRIPTION
Does not install or launch apps, tap controls, change display/navigation settings,
clear logs, or delete application data. Creates a uniquely named screenshot in
/data/local/tmp, pulls and validates its local copy, then removes only that owned
temporary PNG. Failed cleanup records a warning and retained remote path.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory)]
  [ValidatePattern('^[A-Za-z0-9._:-]+$')]
  [string]$Serial,
  [Parameter(Mandatory)]
  [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9_-]{0,100}$')]
  [string]$State,
  [string]$OutputRoot = (Join-Path (Split-Path $PSScriptRoot -Parent) 'output/android-layout-parity'),
  [string]$AdbPath = 'D:\CodexAndroidBuild\sdk\platform-tools\adb.exe',
  [ValidatePattern('^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$')]
  [string]$PackageName = 'com.orbly.urduforkids',
  [ValidateSet('threebutton', 'gesture', 'unknown')]
  [string]$NavigationMode = 'unknown',
  [ValidateRange(0, 2147483647)]
  [int]$ExpectedVersionCode = 0,
  [string]$Notes = '',
  [switch]$IncludeLogs
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $AdbPath -PathType Leaf)) {
  throw "ADB executable not found: $AdbPath. Supply -AdbPath with the installed adb.exe path."
}
$taskAdbExecutable = (Resolve-Path -LiteralPath $AdbPath).Path
$taskWarnings = [Collections.Generic.List[string]]::new()

function Invoke-CaptureAdb {
  param(
    [Parameter(Mandatory)][string[]]$Arguments,
    [switch]$GlobalCommand,
    [switch]$AllowFailure
  )
  $taskProcessInfo = [Diagnostics.ProcessStartInfo]::new()
  $taskProcessInfo.FileName = $taskAdbExecutable
  $taskProcessInfo.UseShellExecute = $false
  $taskProcessInfo.CreateNoWindow = $true
  $taskProcessInfo.RedirectStandardOutput = $true
  $taskProcessInfo.RedirectStandardError = $true
  if (-not $GlobalCommand) {
    $taskProcessInfo.ArgumentList.Add('-s')
    $taskProcessInfo.ArgumentList.Add($Serial)
  }
  foreach ($taskArgument in $Arguments) {
    $taskProcessInfo.ArgumentList.Add($taskArgument)
  }
  $taskProcess = [Diagnostics.Process]::new()
  $taskProcess.StartInfo = $taskProcessInfo
  try {
    if (-not $taskProcess.Start()) { throw 'Unable to start ADB.' }
    $taskStdout = $taskProcess.StandardOutput.ReadToEndAsync()
    $taskStderr = $taskProcess.StandardError.ReadToEndAsync()
    if (-not $taskProcess.WaitForExit(60000)) {
      $taskProcess.Kill()
      throw "ADB timed out: $($Arguments -join ' ')"
    }
    $taskResult = [pscustomobject]@{
      ExitCode = $taskProcess.ExitCode
      Output = $taskStdout.GetAwaiter().GetResult()
      Error = $taskStderr.GetAwaiter().GetResult()
    }
    if ($taskResult.ExitCode -ne 0 -and -not $AllowFailure) {
      throw "ADB failed (exit $($taskResult.ExitCode)): $($Arguments -join ' ')`n$($taskResult.Error)$($taskResult.Output)"
    }
    return $taskResult
  } finally {
    $taskProcess.Dispose()
  }
}

function Write-CaptureText {
  param([string]$Name, [string]$Text)
  [IO.File]::WriteAllText((Join-Path $taskCaptureDirectory $Name), $Text, [Text.UTF8Encoding]::new($false))
}

# Validate transport and installed package before creating any evidence files.
$taskDevices = Invoke-CaptureAdb -GlobalCommand -Arguments @('devices', '-l')
$taskTransport = Invoke-CaptureAdb -Arguments @('get-state')
if ($taskTransport.Output.Trim() -ne 'device') {
  throw "Device $Serial is not connected and authorized. ADB state: $($taskTransport.Output.Trim())"
}
$taskPackagePaths = Invoke-CaptureAdb -Arguments @('shell', 'pm', 'path', $PackageName)
if ($taskPackagePaths.Output -notmatch '(?m)^package:') {
  throw "Package $PackageName is not installed on $Serial. Install the intended test build manually before capture."
}
$taskPackageRead = Invoke-CaptureAdb -Arguments @('shell', 'dumpsys', 'package', $PackageName)
$taskVersionCodeMatch = [regex]::Match($taskPackageRead.Output, '\bversionCode=(\d+)')
$taskVersionCode = if ($taskVersionCodeMatch.Success) { [int]$taskVersionCodeMatch.Groups[1].Value } else { $null }
$taskVersionNameMatch = [regex]::Match($taskPackageRead.Output, '(?m)^\s*versionName=(\S+)')
if ($ExpectedVersionCode -gt 0 -and $taskVersionCode -ne $ExpectedVersionCode) {
  throw "Installed version code is $taskVersionCode; expected $ExpectedVersionCode. Stop before capturing a stale build."
}

$taskCaptureId = [Guid]::NewGuid().ToString('N')
$taskStamp = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ')
$taskCaptureDirectory = Join-Path ([IO.Path]::GetFullPath($OutputRoot)) "$taskStamp-$State-$taskCaptureId"
[IO.Directory]::CreateDirectory($taskCaptureDirectory) | Out-Null
Write-CaptureText -Name 'devices.txt' -Text $taskDevices.Output
Write-CaptureText -Name 'package-paths.txt' -Text $taskPackagePaths.Output
Write-CaptureText -Name 'package.txt' -Text $taskPackageRead.Output

# Capture before slower readbacks. Dynamic states still need direct observation;
# the later window dump is not an atomic record of the exact screenshot frame.
$taskRemoteScreenshot = "/data/local/tmp/orbly-layout-$taskCaptureId.png"
$taskScreenshotAt = [DateTime]::UtcNow.ToString('o')
Invoke-CaptureAdb -Arguments @('shell', 'screencap', '-p', $taskRemoteScreenshot) | Out-Null
$taskScreenshotPath = Join-Path $taskCaptureDirectory 'screen.png'
Invoke-CaptureAdb -Arguments @('pull', $taskRemoteScreenshot, $taskScreenshotPath) | Out-Null

$taskImageStream = [IO.File]::OpenRead($taskScreenshotPath)
try {
  $taskHeader = [byte[]]::new(24)
  if ($taskImageStream.Read($taskHeader, 0, 24) -ne 24 -or
      [BitConverter]::ToString($taskHeader, 0, 8).Replace('-', '') -ne '89504E470D0A1A0A') {
    throw 'The pulled screenshot is not a valid PNG header.'
  }
  $taskPixelWidth = $taskHeader[16] * 16777216 + $taskHeader[17] * 65536 + $taskHeader[18] * 256 + $taskHeader[19]
  $taskPixelHeight = $taskHeader[20] * 16777216 + $taskHeader[21] * 65536 + $taskHeader[22] * 256 + $taskHeader[23]
} finally {
  $taskImageStream.Dispose()
}

# Remove only this invocation's exact, fixed-prefix GUID file after its local
# copy validates. Never recurse or target application/shared storage paths.
$taskRemoteScreenshotRemoved = $false
if ($taskRemoteScreenshot -eq "/data/local/tmp/orbly-layout-$taskCaptureId.png" -and
    $taskRemoteScreenshot -match '^/data/local/tmp/orbly-layout-[0-9a-f]{32}\.png$') {
  try {
    $taskTemporaryCleanup = Invoke-CaptureAdb -Arguments @('shell', 'rm', '--', $taskRemoteScreenshot) -AllowFailure
    if ($taskTemporaryCleanup.ExitCode -eq 0) {
      $taskRemoteScreenshotRemoved = $true
    } else {
      $taskWarnings.Add("Temporary screenshot cleanup failed; retained $taskRemoteScreenshot. $($taskTemporaryCleanup.Error)$($taskTemporaryCleanup.Output)")
    }
  } catch {
    $taskWarnings.Add("Temporary screenshot cleanup failed; retained $taskRemoteScreenshot. $($_.Exception.Message)")
  }
} else {
  $taskWarnings.Add("Temporary screenshot cleanup skipped because its ownership guard failed; retained $taskRemoteScreenshot.")
}

$taskReadbacks = [ordered]@{
  'size.txt' = @('shell', 'wm', 'size')
  'density.txt' = @('shell', 'wm', 'density')
  'display.txt' = @('shell', 'dumpsys', 'display')
  'window.txt' = @('shell', 'dumpsys', 'window')
  'activity.txt' = @('shell', 'dumpsys', 'activity', 'activities')
}
$taskReadbackText = @{}
foreach ($taskEntry in $taskReadbacks.GetEnumerator()) {
  $taskReadback = Invoke-CaptureAdb -Arguments $taskEntry.Value
  $taskReadbackText[$taskEntry.Key] = $taskReadback.Output
  Write-CaptureText -Name $taskEntry.Key -Text $taskReadback.Output
}
$taskWindowSummary = ($taskReadbackText['window.txt'] -split '\r?\n' |
  Where-Object { $_ -match 'mCurrentFocus|mFocusedApp|com\.orbly|RequestedVisibleTypes|InsetsState|statusBars|navigationBars|displayCutout' }) -join [Environment]::NewLine
Write-CaptureText -Name 'window-summary.txt' -Text $taskWindowSummary

$taskProperties = [ordered]@{}
foreach ($taskProperty in @('ro.product.manufacturer', 'ro.product.model', 'ro.product.device', 'ro.build.version.release', 'ro.build.version.sdk', 'ro.product.cpu.abilist')) {
  $taskPropertyRead = Invoke-CaptureAdb -Arguments @('shell', 'getprop', $taskProperty)
  $taskProperties[$taskProperty] = $taskPropertyRead.Output.Trim()
}
$taskFontRead = Invoke-CaptureAdb -Arguments @('shell', 'settings', 'get', 'system', 'font_scale')
$taskNavigationRead = Invoke-CaptureAdb -Arguments @('shell', 'settings', 'get', 'secure', 'navigation_mode')
$taskOverlayRead = Invoke-CaptureAdb -Arguments @('shell', 'cmd', 'overlay', 'list') -AllowFailure
if ($taskOverlayRead.ExitCode -eq 0) {
  Write-CaptureText -Name 'overlays.txt' -Text $taskOverlayRead.Output
} else {
  $taskWarnings.Add("Overlay listing unavailable: $($taskOverlayRead.Error)$($taskOverlayRead.Output)")
}

$taskDensityMatches = [regex]::Matches($taskReadbackText['density.txt'], '(?m)^\s*(?:Physical|Override) density:\s*(\d+)')
$taskDensityDpi = if ($taskDensityMatches.Count -gt 0) {
  [int]$taskDensityMatches[$taskDensityMatches.Count - 1].Groups[1].Value
} else { $null }
$taskPixelsPerDp = if ($taskDensityDpi -gt 0) { $taskDensityDpi / 160.0 } else { $null }

if ($IncludeLogs) {
  $taskPidRead = Invoke-CaptureAdb -Arguments @('shell', 'pidof', '-s', $PackageName) -AllowFailure
  $taskPidText = $taskPidRead.Output.Trim()
  if ($taskPidRead.ExitCode -eq 0 -and $taskPidText -match '^\d+$') {
    $taskLogs = Invoke-CaptureAdb -Arguments @('logcat', '-d', "--pid=$taskPidText", '-v', 'threadtime') -AllowFailure
    if ($taskLogs.ExitCode -eq 0) {
      Write-CaptureText -Name 'logcat.txt' -Text $taskLogs.Output
    } else { $taskWarnings.Add("App log snapshot unavailable: $($taskLogs.Error)") }
  } else { $taskWarnings.Add('App process was not running; app-scoped log snapshot skipped.') }
}

$taskMetadata = [ordered]@{
  capturedAtUtc = [DateTime]::UtcNow.ToString('o')
  screenshotRequestedAtUtc = $taskScreenshotAt
  serial = $Serial
  state = $State
  package = $PackageName
  installedVersionCode = $taskVersionCode
  installedVersionName = if ($taskVersionNameMatch.Success) { $taskVersionNameMatch.Groups[1].Value } else { $null }
  properties = $taskProperties
  navigationModeLabel = $NavigationMode
  navigationModeReadback = $taskNavigationRead.Output.Trim()
  systemFontScale = $taskFontRead.Output.Trim()
  logicalDensityDpi = $taskDensityDpi
  pixelsPerDp = $taskPixelsPerDp
  screenshotPixels = @{ width = $taskPixelWidth; height = $taskPixelHeight }
  estimatedFullDisplayDp = if ($taskPixelsPerDp) {
    @{ width = [Math]::Round($taskPixelWidth / $taskPixelsPerDp, 2); height = [Math]::Round($taskPixelHeight / $taskPixelsPerDp, 2) }
  } else { $null }
  screenshotSha256 = (Get-FileHash -LiteralPath $taskScreenshotPath -Algorithm SHA256).Hash
  remoteScreenshot = $taskRemoteScreenshot
  remoteScreenshotRemoved = $taskRemoteScreenshotRemoved
  retainedRemoteScreenshot = if ($taskRemoteScreenshotRemoved) { $null } else { $taskRemoteScreenshot }
  notes = $Notes
  timing = 'Screenshot precedes window/device readbacks; transient states are not captured atomically.'
  warnings = @($taskWarnings.ToArray())
  result = 'Evidence captured; visual and behavior verdicts require manual review.'
}
Write-CaptureText -Name 'capture.json' -Text ($taskMetadata | ConvertTo-Json -Depth 6)
foreach ($taskWarning in $taskWarnings) { Write-Warning $taskWarning }
Write-Output "Native evidence captured: $taskCaptureDirectory"
