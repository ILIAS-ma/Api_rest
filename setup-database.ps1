# Script de configuration de la base de données pour API Platform Lost & Found
# Usage: .\setup-database.ps1

Write-Host "=== Configuration de la base de données ===" -ForegroundColor Cyan

# Vérifier si Docker est en cours d'exécution
$dockerRunning = docker ps 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Docker n'est pas en cours d'exécution. Démarrez Docker Desktop d'abord." -ForegroundColor Yellow
    exit 1
}

Write-Host "✓ Docker est en cours d'exécution" -ForegroundColor Green

# Démarrer les services Docker
Write-Host "`n📦 Démarrage des services Docker (PostgreSQL)..." -ForegroundColor Cyan
docker compose up -d database

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erreur lors du démarrage de Docker Compose" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Services Docker démarrés" -ForegroundColor Green

# Attendre que PostgreSQL soit prêt
Write-Host "`n⏳ Attente que PostgreSQL soit prêt..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

# Vérifier la connexion
$dbCheck = docker compose exec -T database pg_isready -U app 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ PostgreSQL est prêt" -ForegroundColor Green
} else {
    Write-Host "⚠️  PostgreSQL n'est pas encore prêt, attente supplémentaire..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
}

# Générer les clés JWT si elles n'existent pas
Write-Host "`n🔐 Génération des clés JWT..." -ForegroundColor Cyan
if (-not (Test-Path "config\jwt\private.pem") -or -not (Test-Path "config\jwt\public.pem")) {
    Write-Host "Génération des clés JWT..." -ForegroundColor Yellow
    # Note: Vous devrez exécuter manuellement: php bin/console lexik:jwt:generate-keypair
    Write-Host "⚠️  Exécutez manuellement: php bin/console lexik:jwt:generate-keypair" -ForegroundColor Yellow
} else {
    Write-Host "✓ Clés JWT déjà présentes" -ForegroundColor Green
}

# Créer les migrations
Write-Host "`n📝 Création des migrations..." -ForegroundColor Cyan
Write-Host "Exécutez: php bin/console make:migration" -ForegroundColor Yellow

# Appliquer les migrations
Write-Host "`n🚀 Pour appliquer les migrations, exécutez:" -ForegroundColor Cyan
Write-Host "   php bin/console doctrine:migrations:migrate --no-interaction" -ForegroundColor White

Write-Host "`n✅ Configuration terminée!" -ForegroundColor Green
Write-Host "`n📋 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "   1. Mettez à jour votre fichier .env avec:" -ForegroundColor White
Write-Host "      DATABASE_URL=`"postgresql://app:!ChangeMe!@127.0.0.1:5432/app?serverVersion=16&charset=utf8`"" -ForegroundColor Gray
Write-Host "   2. Générez les clés JWT: php bin/console lexik:jwt:generate-keypair" -ForegroundColor White
Write-Host "   3. Créez les migrations: php bin/console make:migration" -ForegroundColor White
Write-Host "   4. Appliquez les migrations: php bin/console doctrine:migrations:migrate" -ForegroundColor White

