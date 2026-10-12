# Lance CyberPath en arrière-plan. Utilisé au démarrage de la session Windows (voir install-autostart.ps1),
# mais peut aussi être lancé à la main. Les messages du serveur vont dans data\server.log.
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
New-Item -ItemType Directory -Force (Join-Path $root "data") | Out-Null
$log = Join-Path $root "data\server.log"

# Déjà lancé : rien à faire.
if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 }

# Le journal est remis à zéro s'il dépasse 5 Mo.
if ((Test-Path $log) -and (Get-Item $log).Length -gt 5MB) { Remove-Item $log }
Add-Content $log "`r`n[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Démarrage de CyberPath" -Encoding UTF8

# Recompile si le code a changé depuis la dernière compilation (nouvelles leçons, mises à jour).
$buildId = Join-Path $root ".next\BUILD_ID"
$needBuild = -not (Test-Path $buildId)
if (-not $needBuild) {
  $built = (Get-Item $buildId).LastWriteTime
  $sources = @(Get-ChildItem (Join-Path $root "src") -Recurse -File) + @(Get-Item (Join-Path $root "package.json"))
  $needBuild = [bool]($sources | Where-Object { $_.LastWriteTime -gt $built } | Select-Object -First 1)
}
if ($needBuild) {
  Add-Content $log "Code modifié : nouvelle compilation…" -Encoding UTF8
  cmd.exe /c "npm run build >> `"$log`" 2>&1"
}

cmd.exe /c "npm start >> `"$log`" 2>&1"
