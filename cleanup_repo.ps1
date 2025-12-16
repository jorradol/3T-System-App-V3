param([string]$PAT)
if (-not $PAT) { Write-Error 'Provide -PAT parameter'; exit 1 }
$owner='jorradol'; $repo='3TSystem'
$headers = @{ Authorization = 'token ' + $PAT; 'User-Agent' = '3TCleanup' }
function Delete-FileFromRepo($path) {
    try {
        $c = Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo/contents/$path" -Headers $headers -ErrorAction Stop
        $sha = $c.sha
        $body = @{ message = "Remove $path"; sha = $sha; branch = 'main' } | ConvertTo-Json
        Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo/contents/$path" -Method Delete -Headers $headers -Body $body -ContentType 'application/json' -ErrorAction Stop
        Write-Host "Deleted: $path"
    } catch {
        Write-Warning "Could not delete $path: $_"
    }
}

function Upsert-Gitignore($entries) {
    $path = '.gitignore'
    try {
        $c = Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo/contents/$path?ref=main" -Headers $headers -ErrorAction Stop
        $sha = $c.sha
        $existing = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($c.content -replace "\n", ""))
    } catch {
        $sha = $null
        $existing = ""
    }
    $lines = $existing -split "\r?\n" | Where-Object { $_ -ne '' }
    foreach ($e in $entries) { if (-not ($lines -contains $e)) { $lines += $e } }
    $newContent = ($lines -join "`n") + "`n"
    $b64 = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($newContent))
    $body = @{ message = 'Update .gitignore'; content = $b64; branch = 'main' }
    if ($sha) { $body.sha = $sha }
    try {
        $resp = Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo/contents/$path" -Method Put -Headers $headers -Body ($body | ConvertTo-Json) -ContentType 'application/json' -ErrorAction Stop
        Write-Host "Updated .gitignore"
    } catch {
        Write-Error "Failed to update .gitignore: $_"
    }
}

# Delete sensitive env files
Delete-FileFromRepo '.env.local'
Delete-FileFromRepo '.env'

# Update .gitignore with recommended entries
$entries = @(
    'node_modules/',
    'dist/',
    '.env',
    '.env.local',
    'src/dataconnect-generated/',
    'package-lock.json',
    '.DS_Store',
    '*.log'
)
Upsert-Gitignore $entries
