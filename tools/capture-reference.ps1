# Captures de référence des écrans, aux largeurs téléphone (360, 430) et ordinateur (1280).
# Sert à comparer deux versions de l'appli (ex. la version en ligne et la prévisualisation React).
# Utilisation : powershell -File tools/capture-reference.ps1 -OutDir docs/reference [-Url https://...]
param([string]$OutDir = 'docs/reference', [string]$Url = 'https://collectionneurs-de-la-faille.web.app')
$ErrorActionPreference = 'Stop'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$prof = Join-Path ([IO.Path]::GetTempPath()) 'edgeprof-cdp'
$OutDir = (New-Item -ItemType Directory -Force $OutDir).FullName
$port = 9333
$proc = Start-Process $edge -ArgumentList @('--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',"--user-data-dir=$prof","--remote-debugging-port=$port",'about:blank') -PassThru
Start-Sleep 3
$tab = (Invoke-RestMethod "http://127.0.0.1:$port/json/list") | Where-Object { $_.type -eq 'page' } | Select-Object -First 1
$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(30)
$ws.ConnectAsync([Uri]$tab.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
$script:id = 0
function Send-Cdp([string]$method, $params) {
  $script:id++
  $msg = @{ id = $script:id; method = $method; params = $params } | ConvertTo-Json -Depth 6 -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($msg)
  $ws.SendAsync([ArraySegment[byte]]$bytes, 'Text', $true, [Threading.CancellationToken]::None).Wait()
  $buf = New-Object byte[] 1048576
  while ($true) {
    $sb = New-Object Text.StringBuilder
    do {
      $r = $ws.ReceiveAsync([ArraySegment[byte]]$buf, [Threading.CancellationToken]::None).Result
      [void]$sb.Append([Text.Encoding]::UTF8.GetString($buf, 0, $r.Count))
    } while (-not $r.EndOfMessage)
    $o = $sb.ToString() | ConvertFrom-Json
    if ($o.id -eq $script:id) { return $o }
  }
}
[void](Send-Cdp 'Page.enable' @{})
$sizes = @(
  @{ n = '360'; w = 360;  h = 780; s = 2; m = $true },
  @{ n = '430'; w = 430;  h = 932; s = 2; m = $true },
  @{ n = 'pc';  w = 1280; h = 800; s = 1; m = $false }
)
foreach ($z in $sizes) {
  [void](Send-Cdp 'Emulation.setDeviceMetricsOverride' @{ width = $z.w; height = $z.h; deviceScaleFactor = $z.s; mobile = $z.m })
  [void](Send-Cdp 'Emulation.setTouchEmulationEnabled' @{ enabled = $z.m })
  foreach ($r in 'cartes','collection','decks','echanges','galerie') {
    [void](Send-Cdp 'Page.navigate' @{ url = 'about:blank' })
    Start-Sleep -Milliseconds 300
    [void](Send-Cdp 'Page.navigate' @{ url = "$Url/#$r" })
    Start-Sleep 7
    $shot = Send-Cdp 'Page.captureScreenshot' @{ format = 'png' }
    [IO.File]::WriteAllBytes((Join-Path $OutDir "$r-$($z.n).png"), [Convert]::FromBase64String($shot.result.data))
    Write-Output "$r-$($z.n).png"
  }
}
$ws.Dispose()
Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Get-Process msedge -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*edgeprof-cdp*" } | Stop-Process -Force -ErrorAction SilentlyContinue

