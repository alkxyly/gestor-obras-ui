param(
    [string]$FeatureName,

    [switch]$Json
)

$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "common.ps1")

$paths = Get-FeaturePaths -FeatureName $FeatureName

if (-not (Test-Path $paths.FEATURE_DIR)) {
    throw "Diretório da feature não encontrado: $($paths.FEATURE_DIR). Informe -FeatureName ou selecione a branch da feature."
}

if (-not (Test-Path $paths.FEATURE_SPEC)) {
    throw "Especificação não encontrada em $($paths.FEATURE_SPEC). Execute create-new-feature.ps1 ou /speckit.specify primeiro."
}

$planTemplate = Join-Path $paths.TEMPLATES_DIR "plan-template.md"
if (-not (Test-Path $paths.IMPL_PLAN)) {
    $today = Get-Date -Format "yyyy-MM-dd"
    $branchLabel = Split-Path $paths.FEATURE_DIR -Leaf
    if (Test-Path $planTemplate) {
        $content = Get-Content -Path $planTemplate -Raw -Encoding UTF8
        $content = $content.Replace("[###-nome-da-feature]", $branchLabel)
        $content = $content.Replace("[AAAA-MM-DD]", $today)
        Set-Content -Path $paths.IMPL_PLAN -Value $content -Encoding UTF8
    } else {
        New-Item -ItemType File -Path $paths.IMPL_PLAN -Force | Out-Null
    }
}

$result = [PSCustomObject]@{
    FEATURE_SPEC = $paths.FEATURE_SPEC
    IMPL_PLAN    = $paths.IMPL_PLAN
    SPECS_DIR    = $paths.FEATURE_DIR
    CONSTITUTION = $paths.CONSTITUTION
    BRANCH       = $paths.CURRENT_BRANCH
}

if ($Json) {
    $result | ConvertTo-Json -Compress
} else {
    Write-Output "Plano preparado:"
    Write-Output "  FEATURE_SPEC : $($result.FEATURE_SPEC)"
    Write-Output "  IMPL_PLAN    : $($result.IMPL_PLAN)"
    Write-Output "  CONSTITUTION : $($result.CONSTITUTION)"
}
