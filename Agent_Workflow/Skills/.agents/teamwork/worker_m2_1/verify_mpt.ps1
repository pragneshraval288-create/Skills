$mptPath = 'E:\YouTube_Studio\04_GitHub_and_Skills\AI_Animation_Pipelines\MoneyPrinterTurbo'

Write-Host "=== GIT VERIFICATION ==="
$gitUrl = git -C $mptPath remote get-url origin
$gitCommit = git -C $mptPath rev-parse HEAD
$gitBranch = git -C $mptPath rev-parse --abbrev-ref HEAD
$gitLog = git -C $mptPath log -1 --oneline
$gitClean = git -C $mptPath status --porcelain

Write-Host "Remote: $gitUrl"
Write-Host "Commit: $gitCommit"
Write-Host "Branch: $gitBranch"
Write-Host "Latest: $gitLog"
Write-Host "Status porcelain: $gitClean"

Write-Host "`n=== FILE & DIRECTORY METRICS ==="
$allFiles = Get-ChildItem -Path $mptPath -Recurse -File
$allDirs = Get-ChildItem -Path $mptPath -Recurse -Directory
$totalSize = ($allFiles | Measure-Object -Property Length -Sum).Sum / 1MB

Write-Host "Total Files: $($allFiles.Count)"
Write-Host "Total Dirs: $($allDirs.Count)"
Write-Host "Total Size: $([math]::Round($totalSize, 2)) MB"

Write-Host "`n=== KEY FILES CHECK ==="
$keyFiles = @(
    'webui.bat',
    'webui.sh',
    'main.py',
    'cli.py',
    'requirements.txt',
    'pyproject.toml',
    'uv.lock',
    'config.example.toml',
    'config.toml',
    'Dockerfile',
    'LICENSE',
    'README.md',
    'app\__init__.py',
    'app\config\config.py',
    'app\services\llm.py',
    'webui\Main.py'
)

foreach ($f in $keyFiles) {
    $full = Join-Path $mptPath $f
    $exists = Test-Path $full
    $size = if ($exists) { (Get-Item $full).Length } else { 0 }
    $status = if ($exists) { 'OK' } else { 'FAIL' }
    Write-Host "[$status] $f ($size bytes)"
}

Write-Host "`n=== PYTHON SYNTAX CHECK ==="
python -m py_compile "$mptPath\main.py" "$mptPath\cli.py" "$mptPath\app\config\config.py" "$mptPath\app\services\llm.py"
if ($LASTEXITCODE -eq 0) {
    Write-Host "Python py_compile syntax verification: PASSED"
} else {
    Write-Host "Python py_compile syntax verification: FAILED (ExitCode: $LASTEXITCODE)"
}
