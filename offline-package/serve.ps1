# Node 없이 빌드 결과(dist)를 띄우는 아주 작은 웹서버. Windows 기본 PowerShell 5.1만 있으면 된다.
# 관리자 권한·설치 불필요. 내 PC(localhost)에서만 접속된다.
param([int]$Port = 8080, [switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot 'site'
if (-not (Test-Path (Join-Path $root 'index.html'))) {
  Write-Host "site\index.html 을 찾을 수 없습니다: $root" -ForegroundColor Red
  exit 1
}
$rootFull = [System.IO.Path]::GetFullPath($root)

$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'; '.gif' = 'image/gif'; '.ico' = 'image/x-icon'
  '.woff2' = 'font/woff2'; '.woff' = 'font/woff'; '.ttf' = 'font/ttf'; '.otf' = 'font/otf'
  '.txt' = 'text/plain; charset=utf-8'; '.map' = 'application/json'
}

$listener = $null
for ($p = $Port; $p -lt $Port + 20; $p++) {
  try {
    $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
    $listener.Start()
    $Port = $p
    break
  } catch { $listener = $null }
}
if (-not $listener) { Write-Host "빈 포트를 찾지 못했습니다 ($Port~)." -ForegroundColor Red; exit 1 }

$url = "http://localhost:$Port/"
Write-Host ''
Write-Host "  우리라이프 재현 화면: $url" -ForegroundColor Cyan
Write-Host '  끝내려면 이 창을 닫거나 Ctrl+C 를 누르세요.'
Write-Host ''
if (-not $NoBrowser) { Start-Process $url }

function Send-Response($stream, [int]$code, [string]$status, [string]$type, [byte[]]$body) {
  $head = "HTTP/1.1 $code $status`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
  $stream.Write($hb, 0, $hb.Length)
  if ($body.Length -gt 0) { $stream.Write($body, 0, $body.Length) }
}

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 8192, $true)
      $line = $reader.ReadLine()
      while ($true) { $h = $reader.ReadLine(); if ($h -eq $null -or $h -eq '') { break } }
      if (-not $line) { continue }
      $parts = $line.Split(' ')
      $path = [System.Uri]::UnescapeDataString(($parts[1].Split('?')[0]))
      if ($path.EndsWith('/')) { $path += 'index.html' }
      $file = [System.IO.Path]::GetFullPath((Join-Path $rootFull ($path.TrimStart('/').Replace('/', '\'))))
      if (-not $file.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $file -PathType Leaf)) {
        Send-Response $stream 404 'Not Found' 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('404'))
      } else {
        $ext = [System.IO.Path]::GetExtension($file).ToLower()
        $type = $mime[$ext]; if (-not $type) { $type = 'application/octet-stream' }
        $body = if ($parts[0] -eq 'HEAD') { [byte[]]@() } else { [System.IO.File]::ReadAllBytes($file) }
        Send-Response $stream 200 'OK' $type $body
      }
    } catch {
      # 브라우저가 연결을 먼저 끊는 경우 등은 무시
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
