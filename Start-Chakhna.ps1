Set-Location -LiteralPath $PSScriptRoot
if(!(Get-NetTCPConnection -LocalPort 4317 -State Listen -ErrorAction SilentlyContinue)){
 Start-Process node -ArgumentList 'server.js' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
 Start-Sleep -Seconds 2
}
if((Invoke-WebRequest http://127.0.0.1:4317/ -UseBasicParsing).Content -notmatch 'Chakhna'){throw 'Check server'}
if((Invoke-WebRequest http://127.0.0.1:4318/ -UseBasicParsing).Content -notmatch 'Chakhna.*Pickup'){throw 'Check ordering page'}
if(!(Get-Process chakhna-cloudflared -ErrorAction SilentlyContinue)){
 $tunnel=Start-Process -PassThru "$env:TEMP/chakhna-cloudflared.exe" -ArgumentList 'tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:4318' -WindowStyle Hidden -RedirectStandardError "$env:TEMP/chakhna-tunnel.log"
 $tunnel.Id | Set-Content "$env:TEMP/chakhna-tunnel.pid"
}
Start-Process 'http://127.0.0.1:4317/'
for($i=0;$i -lt 30;$i++){
 $link=Select-String -Path "$env:TEMP/chakhna-tunnel.log" -Pattern 'https://[a-z-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue
 if($link){Write-Host $link.Matches[0].Value;break}
 Start-Sleep 1
}
Read-Host 'Copy the customer URL above. Press Enter to finish'


