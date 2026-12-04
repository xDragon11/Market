# =========================================================
# Builds the 3 editions + the 4 showcase demos from src/
# Run after any change in src:  powershell -ExecutionPolicy Bypass -File market-sites\sync.ps1
# =========================================================
$base = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Join-Path $base "src"
$utf8 = New-Object Text.UTF8Encoding $false
$editions = [ordered]@{
  "1-basic"  = @{ ed = "basic";  pages = @("index.html", "admin.html") }
  "2-medium" = @{ ed = "medium"; pages = @("index.html", "admin.html", "driver.html") }
  "3-full"   = @{ ed = "full";   pages = @("index.html", "admin.html", "driver.html", "pos.html") }
}
$scriptFor = @{ "index.html" = "store.js"; "admin.html" = "admin.js"; "driver.html" = "driver.js"; "pos.html" = "pos.js" }

foreach ($name in $editions.Keys) {
  $dir = Join-Path $base $name
  New-Item -ItemType Directory -Force $dir | Out-Null
  $e = $editions[$name]
  $files = @("style.css", "ui.js", "common.js") + $e.pages + ($e.pages | ForEach-Object { $scriptFor[$_] })
  $keep = $files + @("edition.js", "theme.css", "seed.js")
  Get-ChildItem $dir -File | Where-Object { $keep -notcontains $_.Name } | Remove-Item -Force
  foreach ($f in $files) { Copy-Item (Join-Path $src $f) (Join-Path $dir $f) -Force }
  $img = Join-Path $dir "img"
  if (Test-Path $img) { Remove-Item -Recurse -Force $img }
  Copy-Item (Join-Path $src "img") $img -Recurse -Force
  [IO.File]::WriteAllText((Join-Path $dir "edition.js"), "// edition: basic | medium | full`nconst EDITION = `"$($e.ed)`";`n", $utf8)
  [IO.File]::WriteAllText((Join-Path $dir "theme.css"), "/* edition colors: default */`n", $utf8)
  [IO.File]::WriteAllText((Join-Path $dir "seed.js"), "// default supermarket data (see common.js)`n", $utf8)
  Write-Host "$name ($($e.ed)) ok"
}

# ===== Showcase demos (based on the medium edition) =====
foreach ($d in @("restaurant", "juice", "veg", "clothes")) {
  $srcD = Join-Path $src "demos\$d"
  if (-not (Test-Path $srcD)) { continue }
  $dir = Join-Path $base "demos\$d"
  if (Test-Path $dir) { Remove-Item -Recurse -Force $dir }
  New-Item -ItemType Directory -Force $dir | Out-Null
  foreach ($f in @("style.css", "ui.js", "common.js", "admin.html", "admin.js", "driver.html", "driver.js")) { Copy-Item (Join-Path $src $f) (Join-Path $dir $f) -Force }
  Copy-Item (Join-Path $src "demos\_kit\*") $dir -Force
  Copy-Item (Join-Path $srcD "*") $dir -Recurse -Force
  [IO.File]::WriteAllText((Join-Path $dir "edition.js"), "// showcase demo`nconst EDITION = `"medium`";`nconst DEMO = `"$d`";`n", $utf8)
  Write-Host "demos/$d ok"
}
