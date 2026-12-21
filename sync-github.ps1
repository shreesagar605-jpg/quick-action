param(
  [string]$Message = ("Sync QUICK ACTION updates (" + (Get-Date -Format "yyyy-MM-dd HH:mm") + ")")
)

$ErrorActionPreference = "Stop"
$Owner = "shreesagar605-jpg"
$Repo = "quick-action"
$Branch = "main"
$ProjectRoot = $PSScriptRoot

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw "GitHub CLI (gh) is not installed or not in PATH."
}

$ParentCommitSha = (gh api "repos/$Owner/$Repo/git/ref/heads/$Branch" --jq ".object.sha").Trim()
$ParentTreeSha = (gh api "repos/$Owner/$Repo/git/commits/$ParentCommitSha" --jq ".tree.sha").Trim()

$ExcludedNames = @(".DS_Store", "Thumbs.db", "desktop.ini")
$Files = Get-ChildItem -Path $ProjectRoot -File -Recurse | Where-Object {
  $rel = $_.FullName.Substring($ProjectRoot.Length + 1).Replace("\", "/")
  (-not $rel.StartsWith(".git/")) -and
  (-not $rel.StartsWith(".vscode/")) -and
  (-not $rel.StartsWith(".idea/")) -and
  ($ExcludedNames -notcontains $_.Name) -and
  ($_.Extension -ne ".log") -and
  ($_.Extension -ne ".tmp")
} | Sort-Object FullName

$TreeEntries = @()
foreach ($File in $Files) {
  $RelPath = $File.FullName.Substring($ProjectRoot.Length + 1).Replace("\", "/")
  $Bytes = [System.IO.File]::ReadAllBytes($File.FullName)
  $Base64 = [System.Convert]::ToBase64String($Bytes)

  $BlobBody = @{
    content  = $Base64
    encoding = "base64"
  } | ConvertTo-Json -Compress

  $BlobSha = ($BlobBody | gh api "repos/$Owner/$Repo/git/blobs" --input - --jq ".sha").Trim()
  $TreeEntries += @{
    path = $RelPath
    mode = "100644"
    type = "blob"
    sha  = $BlobSha
  }
}

$TreeBody = @{ tree = $TreeEntries } | ConvertTo-Json -Depth 4 -Compress
$NewTreeSha = ($TreeBody | gh api "repos/$Owner/$Repo/git/trees" --input - --jq ".sha").Trim()

if ($NewTreeSha -eq $ParentTreeSha) {
  Write-Host "Already up to date with https://github.com/$Owner/$Repo (tree $NewTreeSha)."
  exit 0
}

$CommitBody = @{
  message = $Message
  tree    = $NewTreeSha
  parents = @($ParentCommitSha)
} | ConvertTo-Json -Compress

$NewCommitSha = ($CommitBody | gh api "repos/$Owner/$Repo/git/commits" --input - --jq ".sha").Trim()
$RefBody = @{ sha = $NewCommitSha; force = $false } | ConvertTo-Json -Compress
$null = $RefBody | gh api -X PATCH "repos/$Owner/$Repo/git/refs/heads/$Branch" --input - --jq ".object.sha"

Write-Host "Synced commit $NewCommitSha to https://github.com/$Owner/$Repo ($Branch)."
Write-Host "GitHub Pages will auto-update at https://$Owner.github.io/$Repo/"
