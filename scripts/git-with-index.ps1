# Workaround: default .git/index cannot be created on this drive; use a sibling index file.
$repoRoot = Split-Path $PSScriptRoot -Parent
$env:GIT_INDEX_FILE = Join-Path $repoRoot ".git\git-index"
& git @args
exit $LASTEXITCODE
