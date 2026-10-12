# Retire CyberPath du démarrage de la session Windows.
$link = Join-Path ([Environment]::GetFolderPath("Startup")) "CyberPath.lnk"
if (Test-Path $link) {
  Remove-Item $link
  Write-Output "Démarrage automatique désactivé."
} else {
  Write-Output "Le démarrage automatique n'était pas activé."
}
