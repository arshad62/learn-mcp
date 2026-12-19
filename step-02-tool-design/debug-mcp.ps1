# Diagnostic: hit the deployed Worker, test root and /mcp, and do an MCP initialize handshake.
# Usage:  .\debug-mcp.ps1
# Override URL:  $env:MCP_URL="https://..." ; .\debug-mcp.ps1

$url = $env:MCP_URL
if (-not $url) { $url = "https://learn-mcp-step-02.arshadasiddiqui.workers.dev" }
if (-not $url.EndsWith("/mcp")) { $url = $url.TrimEnd("/") + "/mcp" }

function Get-Text($content) {
    if ($null -eq $content) { return "<null>" }
    $s = $content
    if ($s.Length -gt 800) { $s = $s.Substring(0, 800) }
    return $s
}

function Invoke-Raw {
    param([string]$Uri, [string]$Method, [string]$Body, [hashtable]$Headers)
    try {
        $resp = Invoke-WebRequest -Uri $Uri -Method $Method -Body $Body -Headers $Headers `
            -UseBasicParsing -ErrorAction Stop
        [pscustomobject]@{ Status = $resp.StatusCode; Content = $resp.Content }
    } catch {
        $code = $null
        $content = $null
        if ($_.Exception.Response) {
            try { $code = [int]$_.Exception.Response.StatusCode } catch {}
        }
        if ($_.ErrorDetails) { $content = $_.ErrorDetails.Message }
        [pscustomobject]@{ Status = $code; Content = $content }
    }
}

$headers = @{ "Content-Type" = "application/json"; "Accept" = "application/json, text/event-stream" }

Write-Host "=== 1) GET / (root) ===" -ForegroundColor Cyan
$r = Invoke-Raw -Uri "https://learn-mcp-step-02.arshadasiddiqui.workers.dev/" -Method Get -Headers @{}
Write-Host "Status: $($r.Status)"
Write-Host "Body (first 400 chars):" -ForegroundColor Yellow
Write-Host (Get-Text $r.Content)
Write-Host ""

Write-Host "=== 2) POST /mcp initialize ===" -ForegroundColor Cyan
$init = '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"diagnostic","version":"1.0"}}}'
$r = Invoke-Raw -Uri $url -Method Post -Body $init -Headers $headers
Write-Host "Status: $($r.Status)"
Write-Host "Body (first 800 chars):" -ForegroundColor Yellow
Write-Host (Get-Text $r.Content)
Write-Host ""

Write-Host "=== 3) POST /mcp tools/list ===" -ForegroundColor Cyan
$list = '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
$r = Invoke-Raw -Uri $url -Method Post -Body $list -Headers $headers
Write-Host "Status: $($r.Status)"
Write-Host "Body (first 800 chars):" -ForegroundColor Yellow
Write-Host (Get-Text $r.Content)
