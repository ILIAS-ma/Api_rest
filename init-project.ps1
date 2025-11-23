# Script d'initialisation du projet API Platform Lost & Found
# Usage: .\init-project.ps1

param(
    [switch]$SkipDocker,
    [switch]$SkipJWT,
    [switch]$SkipMigrations
)

$ErrorActionPreference = "Stop"

Write-Host "`n=== Initialisation du projet API Platform Lost & Found ===" -ForegroundColor Cyan
Write-Host ""

# 1. Vérifier les dépendances
Write-Host "📦 Vérification des dépendances..." -ForegroundColor Cyan

# Vérifier PHP
try {
    $phpVersion = php -v 2>&1 | Select-String -Pattern "PHP (\d+\.\d+)" | ForEach-Object { $_.Matches.Groups[1].Value }
    if ($phpVersion -lt 8.2) {
        Write-Host "❌ PHP 8.2+ requis. Version actuelle: $phpVersion" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ PHP $phpVersion détecté" -ForegroundColor Green
} catch {
    Write-Host "❌ PHP n'est pas installé ou n'est pas dans le PATH" -ForegroundColor Red
    exit 1
}

# Vérifier Composer
try {
    composer --version | Out-Null
    Write-Host "✓ Composer détecté" -ForegroundColor Green
} catch {
    Write-Host "❌ Composer n'est pas installé" -ForegroundColor Red
    exit 1
}

# 2. Installer les dépendances si nécessaire
if (-not (Test-Path "vendor")) {
    Write-Host "`n📥 Installation des dépendances Composer..." -ForegroundColor Cyan
    composer install --no-interaction
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erreur lors de l'installation des dépendances" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Dépendances installées" -ForegroundColor Green
} else {
    Write-Host "✓ Dépendances déjà installées" -ForegroundColor Green
}

# 3. Configuration Docker
if (-not $SkipDocker) {
    Write-Host "`n🐳 Configuration Docker..." -ForegroundColor Cyan
    
    # Vérifier Docker
    try {
        docker --version | Out-Null
        Write-Host "✓ Docker détecté" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Docker n'est pas installé ou n'est pas en cours d'exécution" -ForegroundColor Yellow
        Write-Host "   Ignorez cette étape avec -SkipDocker si vous utilisez PostgreSQL localement" -ForegroundColor Yellow
        $SkipDocker = $true
    }
    
    if (-not $SkipDocker) {
        # Démarrer PostgreSQL
        Write-Host "   Démarrage de PostgreSQL..." -ForegroundColor Yellow
        docker compose up -d database
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ PostgreSQL démarré" -ForegroundColor Green
            Write-Host "   Attente que PostgreSQL soit prêt..." -ForegroundColor Yellow
            Start-Sleep -Seconds 5
        } else {
            Write-Host "⚠️  Impossible de démarrer PostgreSQL. Vérifiez Docker Desktop." -ForegroundColor Yellow
        }
    }
}

# 4. Configuration .env
Write-Host "`n⚙️  Configuration de l'environnement..." -ForegroundColor Cyan

if (Test-Path ".env") {
    $envContent = Get-Content ".env" -Raw
    
    # Vérifier si DATABASE_URL utilise SQLite
    if ($envContent -match 'sqlite://') {
        Write-Host "⚠️  DATABASE_URL utilise SQLite. Mise à jour recommandée pour PostgreSQL." -ForegroundColor Yellow
        Write-Host "   Modifiez .env et remplacez:" -ForegroundColor Yellow
        Write-Host "   DATABASE_URL=`"sqlite:///...`"" -ForegroundColor Gray
        Write-Host "   Par:" -ForegroundColor Yellow
        Write-Host "   DATABASE_URL=`"postgresql://app:!ChangeMe!@127.0.0.1:5432/app?serverVersion=16&charset=utf8`"" -ForegroundColor Gray
    } else {
        Write-Host "✓ DATABASE_URL configuré" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  Fichier .env non trouvé. Créez-le à partir de .env.example" -ForegroundColor Yellow
}

# 5. Génération des clés JWT
if (-not $SkipJWT) {
    Write-Host "`n🔐 Génération des clés JWT..." -ForegroundColor Cyan
    
    if (-not (Test-Path "config\jwt\private.pem") -or -not (Test-Path "config\jwt\public.pem")) {
        Write-Host "   Génération des clés..." -ForegroundColor Yellow
        try {
            php bin/console lexik:jwt:generate-keypair --no-interaction 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✓ Clés JWT générées" -ForegroundColor Green
            } else {
                Write-Host "⚠️  Erreur lors de la génération des clés JWT" -ForegroundColor Yellow
                Write-Host "   Exécutez manuellement: php bin/console lexik:jwt:generate-keypair" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "⚠️  Impossible de générer les clés JWT" -ForegroundColor Yellow
            Write-Host "   Exécutez manuellement: php bin/console lexik:jwt:generate-keypair" -ForegroundColor Yellow
        }
    } else {
        Write-Host "✓ Clés JWT déjà présentes" -ForegroundColor Green
    }
}

# 6. Migrations
if (-not $SkipMigrations) {
    Write-Host "`n📝 Gestion des migrations..." -ForegroundColor Cyan
    
    # Vérifier s'il y a des migrations
    $migrationsDir = "migrations"
    $hasMigrations = (Test-Path $migrationsDir) -and ((Get-ChildItem $migrationsDir -Filter "*.php" -ErrorAction SilentlyContinue).Count -gt 0)
    
    if (-not $hasMigrations) {
        Write-Host "   Création de la migration initiale..." -ForegroundColor Yellow
        try {
            php bin/console make:migration --no-interaction 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✓ Migration créée" -ForegroundColor Green
            } else {
                Write-Host "⚠️  Erreur lors de la création de la migration" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "⚠️  Impossible de créer la migration" -ForegroundColor Yellow
        }
    } else {
        Write-Host "✓ Migrations trouvées" -ForegroundColor Green
    }
    
    # Proposer d'appliquer les migrations
    Write-Host "`n   Pour appliquer les migrations, exécutez:" -ForegroundColor Yellow
    Write-Host "   php bin/console doctrine:migrations:migrate --no-interaction" -ForegroundColor White
}

# Résumé
Write-Host "`n✅ Initialisation terminée!" -ForegroundColor Green
Write-Host "`n📋 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "   1. Vérifiez votre fichier .env (DATABASE_URL)" -ForegroundColor White
Write-Host "   2. Si nécessaire, appliquez les migrations:" -ForegroundColor White
Write-Host "      php bin/console doctrine:migrations:migrate" -ForegroundColor Gray
Write-Host "   3. Démarrez le serveur:" -ForegroundColor White
Write-Host "      symfony server:start" -ForegroundColor Gray
Write-Host "      ou" -ForegroundColor Gray
Write-Host "      php -S localhost:8000 -t public" -ForegroundColor Gray
Write-Host "   4. Accédez à la documentation API:" -ForegroundColor White
Write-Host "      http://localhost:8000/api/docs" -ForegroundColor Gray
Write-Host ""

