$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$packPath = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'urdu-kids-assets-v2.zip'))
if (-not $packPath.StartsWith($projectRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Archive target is outside project.' }
if (Test-Path -LiteralPath $packPath) { throw 'Archive already exists. Use a new output filename or inspect the existing archive before replacing it.' }
$assetEntries = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'inventory.json') -Raw | ConvertFrom-Json
$packFiles = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($entry in $assetEntries) { [void]$packFiles.Add($entry.file) }
foreach ($name in @('index.html','review.css','review.js','assets.js','inventory.json','ASSET-PACK.md','QA.md','serve.cjs','build-inventory.cjs','package.ps1')) { [void]$packFiles.Add('design-review/' + $name) }
Get-ChildItem -LiteralPath (Join-Path $projectRoot 'assets/review-v2') -Recurse -File | Where-Object { $_.Extension -eq '.md' -or $_.Name -eq 'manifest.json' -or $_.Name -eq 'supplemental-manifest.json' -or $_.Name -eq 'learning-object-bounds.json' -or $_.Directory.Name -eq 'references' } | ForEach-Object { [void]$packFiles.Add([IO.Path]::GetRelativePath($projectRoot,$_.FullName).Replace('\','/')) }
$assetRoot = Join-Path $projectRoot 'assets/review-v2'
Get-ChildItem -LiteralPath $assetRoot -Recurse -File | Where-Object { $_.Extension -eq '.md' -or $_.Name -eq 'manifest.json' -or $_.Name -eq 'supplemental-manifest.json' -or $_.Name -eq 'learning-object-bounds.json' -or $_.Directory.Name -eq 'references' } | ForEach-Object { $relative = $_.FullName.Substring($projectRoot.Length + 1).Replace([IO.Path]::DirectorySeparatorChar,'/'); [void]$packFiles.Add($relative) }
Add-Type -AssemblyName System.IO.Compression
$packStream = [IO.File]::Open($packPath,[IO.FileMode]::CreateNew)
$archive = [IO.Compression.ZipArchive]::new($packStream,[IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($relative in ($packFiles | Sort-Object)) {
    $absolute = [IO.Path]::GetFullPath((Join-Path $projectRoot $relative))
    if (-not $absolute.StartsWith($projectRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'File outside project' }
    if (-not (Test-Path -LiteralPath $absolute -PathType Leaf)) { throw ('Missing package file: ' + $relative) }
    $entry = $archive.CreateEntry($relative,[IO.Compression.CompressionLevel]::Optimal)
    $inputStream = [IO.File]::OpenRead($absolute)
    $outputStream = $entry.Open()
    try { $inputStream.CopyTo($outputStream) } finally { $inputStream.Dispose(); $outputStream.Dispose() }
  }
} finally { $archive.Dispose(); $packStream.Dispose() }
Get-Item -LiteralPath $packPath | Select-Object Name,Length
