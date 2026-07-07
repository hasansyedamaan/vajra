Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Project Vajra - Digital Public Safety" -ForegroundColor Cyan
Write-Host "  Starting all services..." -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

Write-Host "[1/4] Installing Python dependencies..." -ForegroundColor Blue
Set-Location -LiteralPath "backend"
pip install -r requirements.txt -q
Set-Location -LiteralPath ".."

Write-Host "[2/4] Installing Node.js dependencies..." -ForegroundColor Blue
Set-Location -LiteralPath "frontend"
npm install --silent
Set-Location -LiteralPath ".."

Write-Host "[3/4] Starting Backend (FastAPI)..." -ForegroundColor Blue
$backendJob = Start-Job -ScriptBlock {
    Set-Location -LiteralPath $using:PWD\backend
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload --log-level info
}

Write-Host "[4/4] Starting Frontend (Next.js)..." -ForegroundColor Blue
$frontendJob = Start-Job -ScriptBlock {
    Set-Location -LiteralPath $using:PWD\frontend
    npm run dev
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Services Running:" -ForegroundColor Green
Write-Host "  Backend:  http://localhost:8000" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "  API Docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow

try {
    while ($true) { Start-Sleep -Seconds 1 }
} finally {
    Stop-Job $backendJob
    Stop-Job $frontendJob
    Remove-Job $backendJob
    Remove-Job $frontendJob
}
