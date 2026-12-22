<#
.SYNOPSIS
  Creates a new course folder from courses/_template and lists it in the main README.

.EXAMPLE
  ./scripts/new-course.ps1 -Slug "machine-learning" -Title "Machine Learning title in Persian" -Instructor "Dr. X"
#>
param(
    [Parameter(Mandatory = $true)][ValidatePattern('^[a-z0-9]+(-[a-z0-9]+)*$')][string]$Slug,
    [Parameter(Mandatory = $true)][string]$Title,
    [string]$Instructor = "-"
)

$ErrorActionPreference = 'Stop'
$root     = Split-Path -Parent $PSScriptRoot
$template = Join-Path $root 'courses/_template'
$target   = Join-Path $root "courses/$Slug"
$utf8     = New-Object System.Text.UTF8Encoding($false)

if (Test-Path $target) { throw "Course folder already exists: $target" }

Copy-Item -Recurse $template $target

Get-ChildItem $target -Recurse -Filter *.md | ForEach-Object {
    $text = [IO.File]::ReadAllText($_.FullName, $utf8)
    $text = $text.Replace('{{TITLE}}', $Title).Replace('{{INSTRUCTOR}}', $Instructor)
    [IO.File]::WriteAllText($_.FullName, $text, $utf8)
}

# Add a row to the courses table in the main README
$readme = Join-Path $root 'README.md'
$marker = '<!-- COURSES-TABLE -->'
$row = "| [$Title](courses/$Slug/) | $Instructor | [briefs](courses/$Slug/briefs/) | [mindmaps](courses/$Slug/mindmaps/) | [quizzes](courses/$Slug/quizzes/) |"
$text = [IO.File]::ReadAllText($readme, $utf8)
$text = $text.Replace($marker, "$row`n$marker")
[IO.File]::WriteAllText($readme, $text, $utf8)

Write-Host "Created courses/$Slug and added it to README.md"
