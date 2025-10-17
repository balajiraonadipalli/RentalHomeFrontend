# Script to get your computer's IP address for physical device testing
# Run this script to find the IP address you need to configure in api.config.js

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Finding Your Computer's IP Address" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$ipAddresses = Get-NetIPAddress -AddressFamily IPv4 | 
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.PrefixOrigin -eq "Dhcp" } |
    Select-Object -ExpandProperty IPAddress

if ($ipAddresses) {
    Write-Host "✅ Found IP Address(es):" -ForegroundColor Green
    foreach ($ip in $ipAddresses) {
        Write-Host "   $ip" -ForegroundColor Yellow
    }
    
    Write-Host "`n📝 Instructions:" -ForegroundColor Cyan
    Write-Host "   1. Copy one of the IP addresses above" -ForegroundColor White
    Write-Host "   2. Open: frontend/src/config/api.config.js" -ForegroundColor White
    Write-Host "   3. Set: USE_PHYSICAL_DEVICE = true" -ForegroundColor White
    Write-Host "   4. Set: PHYSICAL_DEVICE_IP = 'YOUR_IP_HERE'" -ForegroundColor White
    Write-Host "   5. Make sure your phone and computer are on the same WiFi network" -ForegroundColor White
    Write-Host "`n" -ForegroundColor White
} else {
    Write-Host "❌ Could not find IP address" -ForegroundColor Red
    Write-Host "   Run 'ipconfig' manually to find your IPv4 Address" -ForegroundColor Yellow
}

