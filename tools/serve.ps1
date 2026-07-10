param(
  [int]$Port = 8080,
  [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

Add-Type -AssemblyName System.Net.Http

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving '$Root' on http://localhost:$Port/"

$mimeMap = @{
  '.html' = 'text/html; charset=utf-8'
  '.htm'  = 'text/html; charset=utf-8'
  '.css'  = 'text/css'
  '.js'   = 'application/javascript'
  '.json' = 'application/json'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.ico'  = 'image/x-icon'
  '.woff' = 'font/woff'
  '.woff2'= 'font/woff2'
  '.pdf'  = 'application/pdf'
}

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    $path = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
    if ($path -eq '/') { $path = '/index.html' }
    $filePath = Join-Path $Root ($path.TrimStart('/'))

    if (Test-Path $filePath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
      $contentType = $mimeMap[$ext]
      if (-not $contentType) { $contentType = 'application/octet-stream' }
      $fileLen = (Get-Item $filePath).Length
      $res.ContentType = $contentType
      $res.AddHeader('Accept-Ranges', 'bytes')
      $res.AddHeader('Access-Control-Allow-Origin', '*')

      # Suporte a Range (o visualizador de PDF do Chrome pede o arquivo em pedacos)
      $start = 0L; $end = $fileLen - 1
      $rangeHeader = $req.Headers['Range']
      if ($rangeHeader -and $rangeHeader -match 'bytes=(\d*)-(\d*)') {
        if ($Matches[1]) { $start = [long]$Matches[1] }
        if ($Matches[2]) { $end = [long]$Matches[2] } elseif ($Matches[1]) { $end = $fileLen - 1 }
        if (-not $Matches[1] -and $Matches[2]) { $start = $fileLen - [long]$Matches[2]; $end = $fileLen - 1 }
        if ($end -ge $fileLen) { $end = $fileLen - 1 }
        $res.StatusCode = 206
        $res.AddHeader('Content-Range', "bytes $start-$end/$fileLen")
      }
      $count = $end - $start + 1
      $res.ContentLength64 = $count

      if ($req.HttpMethod -ne 'HEAD') {
        $fs = [System.IO.File]::OpenRead($filePath)
        try {
          $fs.Seek($start, 'Begin') | Out-Null
          $buffer = New-Object byte[] 65536
          $remaining = $count
          while ($remaining -gt 0) {
            $toRead = [int][Math]::Min(65536, $remaining)
            $read = $fs.Read($buffer, 0, $toRead)
            if ($read -le 0) { break }
            $res.OutputStream.Write($buffer, 0, $read)
            $remaining -= $read
          }
        } finally { $fs.Close() }
      }
    } else {
      $res.StatusCode = 404
      $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 - Not Found: $path")
      $res.OutputStream.Write($notFound, 0, $notFound.Length)
    }
    $res.OutputStream.Close()
  } catch {
    Write-Host "Erro: $_"
  }
}
