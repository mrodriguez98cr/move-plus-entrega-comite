$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

if (-not (Test-Path (Join-Path $backend ".env"))) {
    Copy-Item (Join-Path $backend ".env.example") (Join-Path $backend ".env")
    Write-Host "Creado backend/.env desde .env.example."
}

if (-not (Test-Path (Join-Path $frontend ".env"))) {
    Copy-Item (Join-Path $frontend ".env.example") (Join-Path $frontend ".env")
    Write-Host "Creado frontend/.env desde .env.example."
}

$python = Join-Path $backend ".venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    $python = "python"
}

function Start-HiddenProcess($fileName, $arguments, $workingDirectory) {
    $psi = [System.Diagnostics.ProcessStartInfo]::new()
    $psi.FileName = $fileName
    $psi.Arguments = $arguments
    $psi.WorkingDirectory = $workingDirectory
    $psi.UseShellExecute = $true
    $psi.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
    return [System.Diagnostics.Process]::Start($psi)
}

$backendProcess = Start-HiddenProcess $python "manage.py runserver 8000" $backend
$frontendProcess = Start-HiddenProcess "cmd.exe" "/c npm run dev -- --host 127.0.0.1" $frontend

Write-Host "Backend iniciado en http://localhost:8000 (PID $($backendProcess.Id))"
Write-Host "Frontend iniciado en http://localhost:5173 (PID $($frontendProcess.Id))"
