param(
    [string]$FeatureName,

    [switch]$RequirePlan,

    [switch]$RequireTasks,

    [switch]$Json
)

$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "common.ps1")

$paths = Get-FeaturePaths -FeatureName $FeatureName
$missing = @()

if (-not (Test-Path $paths.CONSTITUTION)) {
    $missing += $paths.CONSTITUTION
}
if (-not (Test-Path $paths.FEATURE_DIR)) {
    $missing += $paths.FEATURE_DIR
}
if (-not (Test-Path $paths.FEATURE_SPEC)) {
    $missing += $paths.FEATURE_SPEC
}
if ($RequirePlan -and -not (Test-Path $paths.IMPL_PLAN)) {
    $missing += $paths.IMPL_PLAN
}
if ($RequireTasks -and -not (Test-Path $paths.TASKS)) {
    $missing += $paths.TASKS
}

$availableDocs = @()
foreach ($candidate in @($paths.FEATURE_SPEC, $paths.IMPL_PLAN, $paths.TASKS, $paths.RESEARCH, $paths.DATA_MODEL, $paths.QUICKSTART)) {
    if (Test-Path $candidate) {
        $availableDocs += (Split-Path $candidate -Leaf)
    }
}

$result = [PSCustomObject]@{
    FEATURE_DIR    = $paths.FEATURE_DIR
    AVAILABLE_DOCS = $availableDocs
    MISSING        = $missing
    OK             = ($missing.Count -eq 0)
}

if ($Json) {
    $result | ConvertTo-Json -Compress
} else {
    Write-Output "Feature Dir   : $($result.FEATURE_DIR)"
    Write-Output "Docs presentes: $($availableDocs -join ', ')"
    if ($missing.Count -gt 0) {
        Write-Error "Pré-requisitos ausentes: $($missing -join '; ')"
        exit 1
    }
    Write-Output "Status        : OK"
}

if ($missing.Count -gt 0) {
    exit 1
}
