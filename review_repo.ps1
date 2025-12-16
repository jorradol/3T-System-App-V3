param([string]$PAT)
if (-not $PAT) { Write-Error 'Provide -PAT parameter'; exit 1 }
$headers = @{ Authorization = 'token ' + $PAT; 'User-Agent' = '3TReview' }
try {
    $tree = Invoke-RestMethod -Uri 'https://api.github.com/repos/jorradol/3TSystem/git/trees/main?recursive=1' -Headers $headers -ErrorAction Stop
} catch {
    Write-Error "Failed to fetch repo tree: $_"
    exit 2
}
$files = $tree.tree | Where-Object { $_.type -eq 'blob' }
$total = $files.Count
$top = $tree.tree | Where-Object { $_.path -notmatch '/' } | Select-Object -ExpandProperty path | Sort-Object
$large = $files | Where-Object { $_.size -and $_.size -gt 1MB } | Select-Object path,size | Sort-Object -Property size -Descending
$secrets = $files | Where-Object { $_.path -match '(?i)(^|/)(\.env|\.env\.local|secret|password|credential|key|\.pem|\.p12|aws|credentials)' } | Select-Object -ExpandProperty path
$report = [PSCustomObject]@{
    TotalFiles = $total
    TopLevel = $top
    LargeFiles = $large
    PotentialSecrets = $secrets
}
$report | ConvertTo-Json -Depth 5 | Out-File review_result.json -Encoding UTF8
Write-Host "WROTE: review_result.json"
Write-Host "Total files: $total"
Write-Host "Top-level entries:"; $top | ForEach-Object { Write-Host "- $_" }
Write-Host "Large files (>1MB):"; $large | ForEach-Object { Write-Host "- $($_.path) ($($_.size) bytes)" }
Write-Host "Potential secret-like files:"; if ($secrets) { $secrets | ForEach-Object { Write-Host "- $_" } } else { Write-Host "- none found" }
