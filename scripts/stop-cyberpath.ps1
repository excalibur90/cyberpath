# Arrête le serveur CyberPath lancé en arrière-plan.
$listener = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($listener) {
  Stop-Process -Id $listener.OwningProcess -Force
  Write-Output "CyberPath est arrêté."
} else {
  Write-Output "CyberPath ne tournait pas."
}
