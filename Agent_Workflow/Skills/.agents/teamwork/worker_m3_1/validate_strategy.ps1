$f = 'E:\YouTube_Studio\MASTER_STRATEGY.md'
if (-not (Test-Path $f)) { 
    Write-Error 'File not found'
    exit 1 
}
$content = Get-Content $f -Raw -Encoding UTF8
$tests = @(
    @{ Name = 'Channel Identity'; Pattern = 'Stories That Feel Real|Shadowframe Production Lab' },
    @{ Name = 'Target Audience'; Pattern = 'Adults 18' },
    @{ Name = 'Aesthetic'; Pattern = 'Ufotable.*Demon Slayer' },
    @{ Name = 'Budget'; Pattern = '\$0(\.00)?' },
    @{ Name = 'Hardware CPU'; Pattern = 'i5.*6th Gen' },
    @{ Name = 'Hardware RAM'; Pattern = '8(\.00)?\s*GB' },
    @{ Name = 'Hardware GPU'; Pattern = 'Intel HD.*520' },
    @{ Name = 'Cloud GPU Offload'; Pattern = 'Google Colab.*Kaggle' },
    @{ Name = 'MoneyPrinterTurbo Commit'; Pattern = 'c235354804104665b58679223847f78c2b5e27d4' },
    @{ Name = 'LivePortrait Port'; Pattern = '8890' },
    @{ Name = 'Colab Notebook'; Pattern = 'colab_test\.ipynb' },
    @{ Name = 'Daniel Seed'; Pattern = '418294711' },
    @{ Name = 'Marcus Seed'; Pattern = '884712093' },
    @{ Name = 'Henderson Seed'; Pattern = '339104822' },
    @{ Name = 'Elena Seed'; Pattern = '704192841' },
    @{ Name = 'Phase 1 Completed'; Pattern = '(?s)Phase 1: Concept & Market Research.*Status:.*COMPLETED' },
    @{ Name = 'Phase 2 Completed'; Pattern = '(?s)Phase 2: Scriptwriting & Voiceover Script.*Status:.*COMPLETED' },
    @{ Name = 'Phase 3 Completed'; Pattern = '(?s)Phase 3: Character Concept & Design Prompt Engineering.*Status:.*COMPLETED' },
    @{ Name = 'Phase 4 Completed'; Pattern = '(?s)Phase 4: Local Environment & Tool Setup.*Status:.*COMPLETED' },
    @{ Name = 'Phase 5 Pending'; Pattern = '(?s)Phase 5: Character Image Generation & Sheet Anchor.*Status:.*PENDING' },
    @{ Name = 'Phase 6 Pending'; Pattern = '(?s)Phase 6: Cloud Render Pipelines.*Status:.*PENDING' },
    @{ Name = 'Phase 7 Pending'; Pattern = '(?s)Phase 7: Audio Synthesis, BGM & Timeline Assembly.*Status:.*PENDING' },
    @{ Name = 'Phase 8 Pending'; Pattern = '(?s)Phase 8: Packaging, Release & Distribution.*Status:.*PENDING' },
    @{ Name = 'Phase 9 Pending'; Pattern = '(?s)Phase 9: Channel Analytics & Scaling.*Status:.*PENDING' },
    @{ Name = 'Maintenance Protocol'; Pattern = 'Living Document Maintenance' }
)
$failed = 0
foreach ($t in $tests) {
    if ($content -match $t.Pattern) {
        Write-Host ("[PASS] " + $t.Name)
    } else {
        Write-Host ("[FAIL] " + $t.Name)
        $failed++
    }
}
$lines = (Get-Content $f -Encoding UTF8).Count
$len = $content.Length
Write-Host "Total Tests: $($tests.Count), Failed: $failed, File Lines: $lines, Chars: $len"
if ($failed -gt 0) { exit 1 } else { exit 0 }
