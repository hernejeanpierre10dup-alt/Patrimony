param(
    [ValidateSet("install", "dev", "build")]
    [string]$Action = "dev"
)

$ErrorActionPreference = "Stop"
$RepositoryRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepositoryRoot

function Test-Command {
    param([string]$Name)
    return $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

if (-not (Test-Command "node")) {
    throw "Node.js is required. Install Node.js 18 or newer, then rerun this script."
}

if (-not (Test-Command "npm")) {
    throw "npm is required. Install Node.js 18 or newer, then rerun this script."
}

switch ($Action) {
    "install" {
        npm install
    }
    "dev" {
        npm install
        npm run dev
    }
    "build" {
        npm install
        npm run build
    }
}
