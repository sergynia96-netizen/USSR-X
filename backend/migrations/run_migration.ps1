# Русский: PowerShell script для запуска database migrations на Windows

param(
    [string]$Action = "menu"
)

# Colors
$ErrorColor = "Red"
$SuccessColor = "Green"
$WarningColor = "Yellow"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "USSR X - Database Migration Script" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Load environment variables from .env
function Load-Env {
    $envFile = Join-Path (Split-Path $PSScriptRoot -Parent) ".env"
    if (Test-Path $envFile) {
        Write-Host "📂 Loading .env file..." -ForegroundColor White
        Get-Content $envFile | ForEach-Object {
            if ($_ -match "^\s*([^#][^=]*)\s*=\s*(.*)$") {
                $name = $matches[1].Trim()
                $value = $matches[2].Trim()
                [Environment]::SetEnvironmentVariable($name, $value, "Process")
            }
        }
    }
}

# Default values
Load-Env
$DB_HOST = if ($env:POSTGRES_HOST) { $env:POSTGRES_HOST } else { "localhost" }
$DB_PORT = if ($env:POSTGRES_PORT) { $env:POSTGRES_PORT } else { "5432" }
$DB_NAME = if ($env:POSTGRES_DB) { $env:POSTGRES_DB } else { "ussr_x" }
$DB_USER = if ($env:POSTGRES_USER) { $env:POSTGRES_USER } else { "postgres" }
$DB_PASSWORD = $env:POSTGRES_PASSWORD

Write-Host "Database Configuration:" -ForegroundColor White
Write-Host "  Host: $DB_HOST"
Write-Host "  Port: $DB_PORT"
Write-Host "  Database: $DB_NAME"
Write-Host "  User: $DB_USER"
Write-Host ""

# Check if psql is installed
function Test-Psql {
    $psql = Get-Command psql -ErrorAction SilentlyContinue
    if (-not $psql) {
        Write-Host "❌ Error: psql not found. Please install PostgreSQL client." -ForegroundColor $ErrorColor
        Write-Host "Download from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
        exit 1
    }
}

# Test database connection
function Test-Connection {
    Write-Host "🔌 Testing database connection..." -ForegroundColor White
    $env:PGPASSWORD = $DB_PASSWORD
    $result = & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "\q" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Connection successful" -ForegroundColor $SuccessColor
        return $true
    } else {
        Write-Host "❌ Connection failed. Check your credentials." -ForegroundColor $ErrorColor
        Write-Host $result -ForegroundColor Red
        exit 1
    }
}

# Create database if not exists
function New-Database {
    Write-Host ""
    Write-Host "📦 Checking if database exists..." -ForegroundColor White
    $env:PGPASSWORD = $DB_PASSWORD
    
    $exists = & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -t -c "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" 2>&1
    
    if ($exists -match "1") {
        Write-Host "⚠️  Database '$DB_NAME' already exists" -ForegroundColor $WarningColor
        $confirm = Read-Host "Do you want to drop and recreate it? (y/N)"
        
        if ($confirm -eq "y" -or $confirm -eq "Y") {
            Write-Host "🗑️  Dropping database..." -ForegroundColor White
            & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;" | Out-Null
            
            Write-Host "📦 Creating database..." -ForegroundColor White
            & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;" | Out-Null
            Write-Host "✅ Database created" -ForegroundColor $SuccessColor
        } else {
            Write-Host "Keeping existing database..." -ForegroundColor Yellow
        }
    } else {
        Write-Host "📦 Creating database..." -ForegroundColor White
        & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;" | Out-Null
        Write-Host "✅ Database created" -ForegroundColor $SuccessColor
    }
}

# Apply migration
function Invoke-Migration {
    param([string]$SchemaFile)
    
    Write-Host ""
    Write-Host "🚀 Applying migration: $SchemaFile" -ForegroundColor White
    $env:PGPASSWORD = $DB_PASSWORD
    
    $schemaPath = Join-Path $PSScriptRoot $SchemaFile
    
    if (-not (Test-Path $schemaPath)) {
        Write-Host "❌ Schema file not found: $schemaPath" -ForegroundColor $ErrorColor
        exit 1
    }
    
    & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $schemaPath
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Migration applied successfully" -ForegroundColor $SuccessColor
    } else {
        Write-Host "❌ Migration failed" -ForegroundColor $ErrorColor
        exit 1
    }
}

# Verify migration
function Test-Migration {
    Write-Host ""
    Write-Host "🔍 Verifying migration..." -ForegroundColor White
    $env:PGPASSWORD = $DB_PASSWORD
    
    # Check tables
    $tableCount = & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';"
    Write-Host "  Tables created: $($tableCount.Trim())"
    
    # Check test data
    $userCount = & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;"
    Write-Host "  Test users: $($userCount.Trim())"
    
    $postCount = & psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM posts;"
    Write-Host "  Test posts: $($postCount.Trim())"
    
    Write-Host "✅ Migration verified" -ForegroundColor $SuccessColor
}

# Show menu
function Show-Menu {
    Write-Host ""
    Write-Host "Choose migration type:" -ForegroundColor Cyan
    Write-Host "  1) Basic Schema (init_schema.sql)"
    Write-Host "  2) Advanced Schema (init_schema_advanced.sql) [RECOMMENDED]" -ForegroundColor Green
    Write-Host "  3) Test Connection Only"
    Write-Host "  4) Exit"
    Write-Host ""
    
    $choice = Read-Host "Enter choice [1-4]"
    
    switch ($choice) {
        "1" {
            Invoke-Migration "init_schema.sql"
            Test-Migration
        }
        "2" {
            Invoke-Migration "init_schema_advanced.sql"
            Test-Migration
        }
        "3" {
            Write-Host "Connection test completed." -ForegroundColor Green
        }
        "4" {
            Write-Host "Exiting..." -ForegroundColor Yellow
            exit 0
        }
        default {
            Write-Host "Invalid choice" -ForegroundColor $ErrorColor
            Show-Menu
        }
    }
}

# Main execution
function Main {
    Test-Psql
    Test-Connection
    New-Database
    Show-Menu
    
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "🎉 Migration completed successfully!" -ForegroundColor $SuccessColor
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor White
    Write-Host "  1. Start backend: cd backend && npm start"
    Write-Host "  2. Test API: curl http://localhost:3000/health"
    Write-Host "  3. View docs: cat backend\README-API-ADVANCED.md"
}

# Run
Main

