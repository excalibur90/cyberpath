# Ajoute CyberPath au démarrage de la session Windows (raccourci dans le dossier Démarrage, sans droits administrateur).
# Pour le retirer : scripts\uninstall-autostart.ps1, ou Gestionnaire des tâches > Applications de démarrage.
$root = Split-Path -Parent $PSScriptRoot
$link = Join-Path ([Environment]::GetFolderPath("Startup")) "CyberPath.lnk"

$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
$shortcut.TargetPath = Join-Path $env:WINDIR "System32\WindowsPowerShell\v1.0\powershell.exe"
$shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$root\scripts\start-cyberpath.ps1`""
$shortcut.WorkingDirectory = $root
$shortcut.WindowStyle = 7
$shortcut.Description = "Lance CyberPath au démarrage de la session"
$shortcut.Save()

Write-Output "CyberPath démarrera automatiquement à l'ouverture de ta session ($link)."
