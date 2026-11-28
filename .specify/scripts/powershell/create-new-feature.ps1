param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$FeatureDescription,

    [string]$ShortName,

    [switch]$CreateBranch,

    [switch]$Json
)

$ErrorActionPreference = "Stop"
. (Join-Path $PSScriptRoot "common.ps1")

$repoRoot = Get-RepoRoot
$specsDir = Join-Path $repoRoot "specs"
if (-not (Test-Path $specsDir)) {
    New-Item -ItemType Directory -Path $specsDir -Force | Out-Null
}

$number = Get-NextFeatureNumber -SpecsDir $specsDir
$slugSource = if ($ShortName) { $ShortName } else { $FeatureDescription }
$slug = ConvertTo-FeatureSlug -Text $slugSource
$slugParts = ($slug -split '-') | Select-Object -First 5
$branchName = "$number-$($slugParts -join '-')"

$featureDir = Join-Path $specsDir $branchName
$contractsDir = Join-Path $featureDir "contracts"
$checklistsDir = Join-Path $featureDir "checklists"

New-Item -ItemType Directory -Path $featureDir -Force | Out-Null
New-Item -ItemType Directory -Path $contractsDir -Force | Out-Null
New-Item -ItemType Directory -Path $checklistsDir -Force | Out-Null

$templatePath = Join-Path $repoRoot ".specify\templates\spec-template.md"
$specFile = Join-Path $featureDir "spec.md"

if (Test-Path $templatePath) {
    $today = Get-Date -Format "yyyy-MM-dd"
    $content = Get-Content -Path $templatePath -Raw -Encoding UTF8
    $content = $content.Replace("[###-nome-da-feature]", $branchName)
    $content = $content.Replace("[AAAA-MM-DD]", $today)
    $content = $content.Replace('"$ARGUMENTS"', $FeatureDescription)
    Set-Content -Path $specFile -Value $content -Encoding UTF8
} else {
    New-Item -ItemType File -Path $specFile -Force | Out-Null
}

if ($CreateBranch) {
    git checkout -b $branchName | Out-Null
}

$result = [PSCustomObject]@{
    BRANCH_NAME = $branchName
    FEATURE_DIR = $featureDir
    SPEC_FILE   = $specFile
    FEATURE_NUM = $number
}

if ($Json) {
    $result | ConvertTo-Json -Compress
} else {
    Write-Output "Feature criada com sucesso:"
    Write-Output "  BRANCH_NAME : $($result.BRANCH_NAME)"
    Write-Output "  FEATURE_DIR : $($result.FEATURE_DIR)"
    Write-Output "  SPEC_FILE   : $($result.SPEC_FILE)"
}
