param(
    [int]$Port = 8765,
    [string]$Root = $PSScriptRoot
)

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    Write-Host "Port $Port unavailable, trying 8766..."
    $Port = 8766
    $prefix = "http://localhost:$Port/"
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add($prefix)
    $listener.Start()
}

Write-Host "ElectroLab Server running at $prefix"
Write-Host "Press Ctrl+C to stop."

$mimeTypes = @{
    ".html"        = "text/html; charset=utf-8"
    ".js"          = "application/javascript; charset=utf-8"
    ".mjs"         = "application/javascript; charset=utf-8"
    ".css"         = "text/css; charset=utf-8"
    ".json"        = "application/json; charset=utf-8"
    ".webmanifest" = "application/manifest+json; charset=utf-8"
    ".svg"         = "image/svg+xml"
    ".png"         = "image/png"
    ".ico"         = "image/x-icon"
    ".zip"         = "application/zip"
}

$compressible = @{ ".html"=$true; ".js"=$true; ".mjs"=$true; ".css"=$true; ".json"=$true; ".svg"=$true }
$fullRoot = [System.IO.Path]::GetFullPath($Root)
$fileCache = @{}

function Get-CachedFileEntry([string]$fullFile) {
    $ticks = [System.IO.File]::GetLastWriteTimeUtc($fullFile).Ticks
    if ($fileCache.ContainsKey($fullFile) -and $fileCache[$fullFile].Ticks -eq $ticks) {
        return $fileCache[$fullFile]
    }
    $ext = [System.IO.Path]::GetExtension($fullFile).ToLowerInvariant()
    $ctype = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
    $bytes = [System.IO.File]::ReadAllBytes($fullFile)
    $gzBytes = $null
    if ($compressible.ContainsKey($ext) -and $bytes.Length -gt 256) {
        $ms = New-Object System.IO.MemoryStream
        $gz = New-Object System.IO.Compression.GzipStream($ms, [System.IO.Compression.CompressionLevel]::Fastest, $true)
        $gz.Write($bytes, 0, $bytes.Length)
        $gz.Dispose()
        $gzBytes = $ms.ToArray()
        $ms.Dispose()
    }
    $entry = @{
        Ticks = $ticks
        ETag = "`"$ticks-$($bytes.Length)`""
        ContentType = $ctype
        Bytes = $bytes
        GzipBytes = $gzBytes
    }
    $fileCache[$fullFile] = $entry
    return $entry
}

# Pre-warm RAM cache for instant first load
Get-ChildItem -Path $fullRoot -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    [void](Get-CachedFileEntry $_.FullName)
}
Write-Host "Pre-cached $($fileCache.Count) static assets in memory."

$listener.IgnoreWriteExceptions = $true

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    $relPath = $request.Url.LocalPath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = "index.html" }
    $relPath = $relPath -replace '/', '\'
    $fullFile = [System.IO.Path]::GetFullPath((Join-Path $fullRoot $relPath))

    if (-not $fullFile.StartsWith($fullRoot) -or -not (Test-Path $fullFile -PathType Leaf)) {
        $response.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $relPath")
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
        $response.Close()
        continue
    }

    $entry = Get-CachedFileEntry $fullFile
    $response.ContentType = $entry.ContentType
    $response.Headers.Add("Cache-Control", "no-cache")
    $response.Headers.Add("ETag", $entry.ETag)
    $response.KeepAlive = $true

    $ifNoneMatch = $request.Headers["If-None-Match"]
    if ($ifNoneMatch -eq $entry.ETag) {
        $response.StatusCode = 304
        $response.ContentLength64 = 0
        $response.Close()
        continue
    }

    $acceptEnc = $request.Headers["Accept-Encoding"]
    if ($null -ne $entry.GzipBytes -and $acceptEnc -match "gzip") {
        $response.Headers.Add("Content-Encoding", "gzip")
        $payload = $entry.GzipBytes
    } else {
        $payload = $entry.Bytes
    }
    $response.ContentLength64 = $payload.Length
    $response.OutputStream.Write($payload, 0, $payload.Length)
    $response.Close()
}
