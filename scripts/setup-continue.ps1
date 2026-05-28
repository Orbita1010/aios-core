Write-Host "--- Verificando Ambiente KumbuFlow ---" -ForegroundColor Cyan
Write-Host "Python: $(python --version)"
Write-Host "Caminho: $PSScriptRoot"

# Verifica se o ambiente virtual est? ativo
if ($env:VIRTUAL_ENV) { 
    Write-Host "VENV: Ativo" -ForegroundColor Green 
} else { 
    Write-Host "VENV: Inativo (Ative para evitar erros)" -ForegroundColor Yellow 
}

Write-Host "`nTestando bibliotecas..."
try {
    python -c "import google.genai; import mysql.connector; print('Bibliotecas OK')"
} catch {
    Write-Host "Erro nas bibliotecas!" -ForegroundColor Red
}

Write-Host "`nSetup complete!" -ForegroundColor Green
