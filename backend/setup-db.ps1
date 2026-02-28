# Script para crear la base de datos y la tabla en PostgreSQL (Windows).
# Ejecutar DESPUES de instalar PostgreSQL y haber puesto la contraseña del usuario postgres.
#
# Uso:
#   1. Abre PowerShell y ve a la carpeta backend:  cd backend
#   2. Ejecuta:  .\setup-db.ps1
#   3. Cuando pida password, escribe la contraseña del usuario postgres.

$pgBin = "C:\Program Files\PostgreSQL\16\bin"
if (-not (Test-Path $pgBin)) {
    $pgBin = "C:\Program Files\PostgreSQL\15\bin"
}
if (-not (Test-Path $pgBin)) {
    Write-Host "No se encontro PostgreSQL en Program Files. Ajusta la ruta en este script o ejecuta a mano:"
    Write-Host "  createdb -U postgres ideas_db"
    Write-Host "  psql -U postgres -d ideas_db -f schema.sql"
    exit 1
}

$env:PGPASSWORD = Read-Host "Password del usuario postgres"

Write-Host "Creando base de datos ideas_db..."
& "$pgBin\createdb.exe" -U postgres ideas_db 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host " (puede que ya exista, continuando...)"
}

Write-Host "Creando tabla ideas..."
& "$pgBin\psql.exe" -U postgres -d ideas_db -f (Join-Path $PSScriptRoot "schema.sql")
if ($LASTEXITCODE -eq 0) {
    Write-Host "Listo. Ahora en backend\.env pon: DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/ideas_db"
} else {
    Write-Host "Error al ejecutar el schema. Revisa que la contraseña sea correcta."
}
