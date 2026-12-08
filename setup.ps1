$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

if (-not (Test-Path (Join-Path $backend ".env"))) {
    Copy-Item (Join-Path $backend ".env.example") (Join-Path $backend ".env")
}

if (-not (Test-Path (Join-Path $frontend ".env"))) {
    Copy-Item (Join-Path $frontend ".env.example") (Join-Path $frontend ".env")
}

if (-not (Test-Path (Join-Path $backend ".venv"))) {
    python -m venv (Join-Path $backend ".venv")
}

& (Join-Path $backend ".venv\Scripts\python.exe") -m pip install --upgrade pip
if ($LASTEXITCODE -ne 0) { throw "No se pudo actualizar pip." }

& (Join-Path $backend ".venv\Scripts\python.exe") -m pip install -r (Join-Path $backend "requirements.txt")
if ($LASTEXITCODE -ne 0) { throw "No se pudieron instalar las dependencias de Python." }

Push-Location $frontend
npm install
if ($LASTEXITCODE -ne 0) { throw "No se pudieron instalar las dependencias de npm." }
Pop-Location

Write-Host "Listo. Ejecuta .\start-dev.ps1 para levantar backend y frontend."
