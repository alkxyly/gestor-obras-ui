# Funções compartilhadas para scripts do GitHub Spec Kit (PowerShell)

function Get-RepoRoot {
    try {
        $gitRoot = git rev-parse --show-toplevel 2>$null
        if ($LASTEXITCODE -eq 0 -and $gitRoot) {
            return (Resolve-Path $gitRoot).Path
        }
    } catch {}
    return (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
}

function Get-CurrentBranch {
    if ($env:SPECIFY_FEATURE) {
        return $env:SPECIFY_FEATURE
    }
    try {
        $branch = git rev-parse --abbrev-ref HEAD 2>$null
        if ($LASTEXITCODE -eq 0 -and $branch) {
            return $branch.Trim()
        }
    } catch {}
    return ""
}

function ConvertTo-FeatureSlug {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Text
    )
    $normalized = $Text.Normalize([Text.NormalizationForm]::FormD)
    $sb = New-Object System.Text.StringBuilder
    foreach ($ch in $normalized.ToCharArray()) {
        if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($ch) -ne [Globalization.UnicodeCategory]::NonSpacingMark) {
            [void]$sb.Append($ch)
        }
    }
    $clean = $sb.ToString().ToLowerInvariant()
    $clean = [regex]::Replace($clean, '[^a-z0-9]+', '-')
    $clean = $clean.Trim('-')
    if (-not $clean) {
        $clean = "feature"
    }
    return $clean
}

function Get-NextFeatureNumber {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SpecsDir
    )
    $highest = 0
    if (Test-Path $SpecsDir) {
        Get-ChildItem -Path $SpecsDir -Directory | ForEach-Object {
            if ($_.Name -match '^(\d{3})-') {
                $num = [int]$matches[1]
                if ($num -gt $highest) {
                    $highest = $num
                }
            }
        }
    }
    return ($highest + 1).ToString("000")
}

function Get-FeaturePaths {
    param(
        [string]$FeatureName
    )
    $repoRoot = Get-RepoRoot
    $specsRoot = Join-Path $repoRoot "specs"
    $branch = if ($FeatureName) { $FeatureName } else { Get-CurrentBranch }

    $featureDir = $null
    if ($branch -and (Test-Path (Join-Path $specsRoot $branch))) {
        $featureDir = Join-Path $specsRoot $branch
    } elseif ($branch -match '^(\d{3})-') {
        $prefix = $matches[1]
        $matchDir = Get-ChildItem -Path $specsRoot -Directory -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -like "$prefix-*" } |
            Select-Object -First 1
        if ($matchDir) {
            $featureDir = $matchDir.FullName
        }
    }

    if (-not $featureDir) {
        $featureDir = Join-Path $specsRoot $branch
    }

    return [PSCustomObject]@{
        REPO_ROOT      = $repoRoot
        SPECS_ROOT     = $specsRoot
        CURRENT_BRANCH = $branch
        FEATURE_DIR    = $featureDir
        FEATURE_SPEC   = Join-Path $featureDir "spec.md"
        IMPL_PLAN      = Join-Path $featureDir "plan.md"
        TASKS          = Join-Path $featureDir "tasks.md"
        RESEARCH       = Join-Path $featureDir "research.md"
        DATA_MODEL     = Join-Path $featureDir "data-model.md"
        QUICKSTART     = Join-Path $featureDir "quickstart.md"
        CONTRACTS_DIR  = Join-Path $featureDir "contracts"
        CHECKLISTS_DIR = Join-Path $featureDir "checklists"
        CONSTITUTION   = Join-Path $repoRoot ".specify\memory\constitution.md"
        TEMPLATES_DIR  = Join-Path $repoRoot ".specify\templates"
    }
}
