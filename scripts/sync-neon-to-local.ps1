<#
.SYNOPSIS
    Mirrors the deployed Neon PostgreSQL database into the local Lifestack_db backup database.
.DESCRIPTION
    Streams table snapshots across PostgreSQL versions (e.g. Neon PG 18 -> local PG 17)
    via psql \copy CSV export/import so backup sync never fails due to pg_dump version checks.
#>
$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $repoRoot '.env'
$envMap = @{}

if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith('#') -and $line -match '^([^=]+)=(.*)$') {
            $k = $Matches[1].Trim()
            $v = $Matches[2].Trim().Trim('"').Trim("'")
            $envMap[$k] = $v
        }
    }
}

$psql = Get-ChildItem "C:\Program Files\PostgreSQL" -Recurse -Filter psql.exe -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty FullName

if (-not $psql) {
    throw "PostgreSQL psql.exe was not found under C:\Program Files\PostgreSQL."
}

$sourceUri = $envMap['NEON_DATABASE_URL']
if (-not $sourceUri) {
    $jdbcPrimary = $envMap['DATABASE_URL']
    if ($jdbcPrimary -and $jdbcPrimary.StartsWith('jdbc:postgresql://')) {
        $raw = $jdbcPrimary.Substring('jdbc:'.Length)
        $u = $envMap['DATABASE_USERNAME']
        $p = $envMap['DATABASE_PASSWORD']
        if ($raw -match '^postgresql://([^/]+)(/.*)$') {
            $sourceUri = "postgresql://${u}:${p}@$($Matches[1])$($Matches[2])"
        }
    }
}

if (-not $sourceUri) {
    throw "Set NEON_DATABASE_URL or Neon JDBC DATABASE_URL in .env before running backup sync."
}

$backupJdbc = $envMap['BACKUP_DATABASE_URL']
if (-not $backupJdbc) { $backupJdbc = 'jdbc:postgresql://localhost:5432/Lifestack_db' }
$backupUser = $envMap['BACKUP_DATABASE_USERNAME']
if (-not $backupUser) { $backupUser = 'root' }
$backupPass = $envMap['BACKUP_DATABASE_PASSWORD']
if (-not $backupPass) { $backupPass = 'Rohan@3215' }

if ($backupJdbc -notmatch '^jdbc:postgresql://([^:/]+):?(\d+)?/([^?]+)') {
    throw "Invalid BACKUP_DATABASE_URL format: $backupJdbc"
}
$localHost = $Matches[1]
$localPort = if ($Matches[2]) { $Matches[2] } else { '5432' }
$localDb = $Matches[3]

$tempDir = Join-Path $env:TEMP ("lifestack-sync-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$tables = @(
    @{ Name = 'users'; Query = 'SELECT * FROM users ORDER BY created_at ASC' },
    @{ Name = 'tasks'; Query = 'SELECT * FROM tasks ORDER BY created_at ASC' },
    @{ Name = 'goals'; Query = 'SELECT * FROM goals ORDER BY created_at ASC' },
    @{ Name = 'milestones'; Query = 'SELECT * FROM milestones ORDER BY created_at ASC' },
    @{ Name = 'technologies'; Query = 'SELECT * FROM technologies ORDER BY created_at ASC' },
    @{ Name = 'technology_topics'; Query = 'SELECT * FROM technology_topics ORDER BY created_at ASC' },
    @{ Name = 'code_files'; Query = 'WITH RECURSIVE tree AS (SELECT id, user_id, parent_id, name, type, language, content, github_url, created_at, updated_at, 0 AS lvl FROM code_files WHERE parent_id IS NULL UNION ALL SELECT c.id, c.user_id, c.parent_id, c.name, c.type, c.language, c.content, c.github_url, c.created_at, c.updated_at, t.lvl + 1 FROM code_files c JOIN tree t ON c.parent_id = t.id) SELECT id, user_id, parent_id, name, type, language, content, github_url, created_at, updated_at FROM tree ORDER BY lvl ASC, created_at ASC' },
    @{ Name = 'earned_badges'; Query = 'SELECT * FROM earned_badges ORDER BY earned_at ASC' },
    @{ Name = 'job_applications'; Query = 'SELECT * FROM job_applications ORDER BY created_at ASC' },
    @{ Name = 'user_activity_logs'; Query = 'SELECT * FROM user_activity_logs ORDER BY created_at ASC' }
)

try {
    Write-Host "Exporting data from deployed Neon database..."
    foreach ($t in $tables) {
        $csvPath = (Join-Path $tempDir "$($t.Name).csv").Replace('\', '/')
        & $psql $sourceUri -v ON_ERROR_STOP=1 -c "\copy ($($t.Query)) TO '$csvPath' WITH (FORMAT csv, HEADER true)"
        if ($LASTEXITCODE -ne 0) { throw "Export failed on table $($t.Name)" }
    }

    Write-Host "Restoring snapshot into local backup '$localDb'..."
    $env:PGPASSWORD = $backupPass
    $sqlLines = @("BEGIN;", "TRUNCATE TABLE user_activity_logs, job_applications, earned_badges, code_files, technology_topics, technologies, milestones, goals, tasks, users RESTART IDENTITY CASCADE;")
    foreach ($t in $tables) {
        $csvPath = (Join-Path $tempDir "$($t.Name).csv").Replace('\', '/')
        $sqlLines += "\copy $($t.Name) FROM '$csvPath' WITH (FORMAT csv, HEADER true)"
    }
    $sqlLines += "COMMIT;"

    $restoreSql = Join-Path $tempDir 'restore.sql'
    $sqlLines -join "`n" | Set-Content -Path $restoreSql -Encoding UTF8

    & $psql -h $localHost -p $localPort -U $backupUser -d $localDb -v ON_ERROR_STOP=1 -f $restoreSql | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Local restore failed with exit code $LASTEXITCODE" }

    Write-Host "Local backup database '$localDb' synced cleanly with Neon!"
} finally {
    $env:PGPASSWORD = ''
    if (Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue }
}
