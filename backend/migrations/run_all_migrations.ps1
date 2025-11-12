# ============================================================================
# USSR X - Automatic SQL Migrations Runner
# Executes all migrations in correct order
# ============================================================================

# Script parameters (must be at the top)
param(
    [switch]$AutoContinue,
    [switch]$SkipErrors
)

$ErrorActionPreference = "Stop"

function Write-Success {
    param([string]$Message)
    Write-Host "SUCCESS: $Message" -ForegroundColor Green
}

function Write-ErrorMsg {
    param([string]$Message)
    Write-Host "ERROR: $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "INFO: $Message" -ForegroundColor Cyan
}

function Write-WarningMsg {
    param([string]$Message)
    Write-Host "WARNING: $Message" -ForegroundColor Yellow
}

# Connection configuration
$DOCKER_CONTAINER = "ussrx-postgres"
$DB_HOST = "localhost"
$DB_PORT = "5432"
$DB_NAME = "ussrx_db"
$DB_USER = "ussrx_admin"
$DB_PASSWORD = "ussrx_secure_pass_2025"
$MIGRATIONS_DIR = Join-Path $PSScriptRoot "."

# Migration files in execution order
# NOTE: Files are executed in this exact order - do not change without checking dependencies
$MIGRATIONS = @(
    "000_base_schema.sql",                    # Base schema
    "001_billion_scale_schema.sql",            # Sharding for billion-scale
    "002_add_activitypub_support.sql",        # ActivityPub support
    "002_optimized_queries.sql",              # Query optimizations
    "003_add_activity_handlers.sql",          # ActivityPub handlers
    "003_compatibility_layer.sql",            # Compatibility layer for legacy backend
    "004_add_servers_channels.sql",           # Servers and channels
    "004_fix_party_number_length.sql",        # Fix party_number length
    "004_missing_columns.sql",                # Add missing columns
    "006_notifications.sql",                  # Notifications system
    "007_add_oauth_fields.sql",               # OAuth2 fields
    "010_ai_moderation.sql",                  # AI moderation
    "011_gamification.sql",                   # Gamification
    "012_2fa_fields.sql",                     # 2FA fields
    "013_premium_fields.sql",                 # Premium features
    "014_performance_indexes.sql"             # Performance indexes
)

Write-Host ""
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "USSR X - Automatic Migrations Runner" -ForegroundColor Cyan
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host ""

# Check Docker container
Write-Info "Checking Docker container..."
try {
    $containerStatus = docker ps -a --filter "name=$DOCKER_CONTAINER" --format "{{.Status}}"
    if (-not $containerStatus) {
        Write-ErrorMsg "Container '$DOCKER_CONTAINER' not found!"
        Write-Info "Make sure Docker container is running: docker ps -a"
        exit 1
    }
    
    $containerRunning = docker ps --filter "name=$DOCKER_CONTAINER" --format "{{.Names}}"
    if (-not $containerRunning) {
        Write-WarningMsg "Container '$DOCKER_CONTAINER' exists but not running. Starting..."
        docker start $DOCKER_CONTAINER
        Start-Sleep -Seconds 3
    }
    
    Write-Success "Container '$DOCKER_CONTAINER' found and running"
} catch {
    Write-ErrorMsg "Error checking Docker container: $_"
    exit 1
}

# Check PostgreSQL connection
Write-Info "Checking PostgreSQL connection..."
try {
    $testQuery = "SELECT 1;"
    $testResult = docker exec -i $DOCKER_CONTAINER psql -h localhost -U $DB_USER -d $DB_NAME -c $testQuery 2>&1
    
    if ($LASTEXITCODE -ne 0) {
        Write-ErrorMsg "Failed to connect to PostgreSQL!"
        Write-Info "Check that:"
        Write-Info "  1. Container is running: docker ps"
        Write-Info "  2. Password is correct: $DB_PASSWORD"
        Write-Info "  3. Database exists: $DB_NAME"
        exit 1
    }
    
    Write-Success "PostgreSQL connection successful"
} catch {
    Write-ErrorMsg "Error checking connection: $_"
    exit 1
}

# Execute migrations
Write-Host ""
Write-Host "============================================================================" -ForegroundColor Yellow
Write-Host "Starting migrations execution" -ForegroundColor Yellow
Write-Host "============================================================================" -ForegroundColor Yellow
Write-Host ""

$successCount = 0
$errorCount = 0
$startTime = Get-Date

foreach ($migration in $MIGRATIONS) {
    $migrationPath = Join-Path $MIGRATIONS_DIR $migration
    
    if (-not (Test-Path $migrationPath)) {
        Write-WarningMsg "Migration file not found: $migration"
        Write-Info "Skipping..."
        $errorCount++
        continue
    }
    
    Write-Host ""
    Write-Host "------------------------------------------------------------------------" -ForegroundColor Gray
    Write-Info "Executing migration: $migration"
    Write-Host "------------------------------------------------------------------------" -ForegroundColor Gray
    
    try {
        # Copy migration file to container
        $tempFileName = "temp_migration_$(Get-Date -Format 'yyyyMMddHHmmss').sql"
        $copyResult = docker cp $migrationPath "${DOCKER_CONTAINER}:/tmp/$tempFileName" 2>&1
        
        if ($LASTEXITCODE -ne 0) {
            throw "Failed to copy file to container: $copyResult"
        }
        
        # Execute SQL file from container
        $psqlCommand = "PGPASSWORD='$DB_PASSWORD' psql -h localhost -U $DB_USER -d $DB_NAME -f /tmp/$tempFileName -v ON_ERROR_STOP=1"
        $result = docker exec -i $DOCKER_CONTAINER bash -c "$psqlCommand" 2>&1
        $psqlExitCode = $LASTEXITCODE
        
        # Remove temporary file from container
        docker exec $DOCKER_CONTAINER rm -f "/tmp/$tempFileName" | Out-Null
        
        # Check execution result
        if ($psqlExitCode -eq 0 -and -not ($result -match "ERROR|FATAL|syntax error")) {
            Write-Success "Migration '$migration' executed successfully"
            $importantOutput = $result | Select-String -Pattern "CREATE|ALTER|INSERT|UPDATE|NOTICE" | Select-Object -First 10
            if ($importantOutput) {
                Write-Host "Important messages:" -ForegroundColor Gray
                Write-Host ($importantOutput -join "`n") -ForegroundColor Gray
            }
            $successCount++
        } else {
            Write-ErrorMsg "Error executing migration '$migration'"
            Write-Host "Exit code: $psqlExitCode" -ForegroundColor Red
            Write-Host "Error output:" -ForegroundColor Red
            Write-Host $result -ForegroundColor Red
            $errorCount++
            
            # Ask to continue (if not in auto mode)
            if (-not $AutoContinue -and -not $SkipErrors) {
                $continue = Read-Host "Continue with remaining migrations? (y/n)"
                if ($continue -ne "y" -and $continue -ne "Y") {
                    Write-WarningMsg "Migration execution cancelled by user"
                    break
                }
            } elseif ($SkipErrors) {
                Write-WarningMsg "Skipping migration and continuing..."
            }
        }
    } catch {
        Write-ErrorMsg "Exception executing migration '$migration': $_"
        $errorCount++
        
        # Ask to continue (if not in auto mode)
        if (-not $AutoContinue -and -not $SkipErrors) {
            $continue = Read-Host "Continue with remaining migrations? (y/n)"
            if ($continue -ne "y" -and $continue -ne "Y") {
                Write-WarningMsg "Migration execution cancelled by user"
                break
            }
        } elseif ($SkipErrors) {
            Write-WarningMsg "Skipping migration and continuing..."
        }
    }
}

$endTime = Get-Date
$duration = $endTime - $startTime

# Final report
Write-Host ""
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "Final Migration Report" -ForegroundColor Cyan
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host ""

Write-Info "Total migrations: $($MIGRATIONS.Count)"
Write-Success "Successfully executed: $successCount"
if ($errorCount -gt 0) {
    Write-ErrorMsg "Errors: $errorCount"
} else {
    Write-Success "Errors: 0"
}

Write-Info "Execution time: $($duration.TotalSeconds.ToString('F2')) seconds"

Write-Host ""

if ($errorCount -eq 0) {
    Write-Host "============================================================================" -ForegroundColor Green
    Write-Host "ALL MIGRATIONS EXECUTED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "============================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Success "Database is ready to use!"
} else {
    Write-Host "============================================================================" -ForegroundColor Red
    Write-Host "EXECUTION COMPLETED WITH ERRORS" -ForegroundColor Red
    Write-Host "============================================================================" -ForegroundColor Red
    Write-Host ""
    Write-WarningMsg "Check logs above for error details"
}

Write-Host ""

# Usage information
Write-Host ""
Write-Info "Tip: For automatic continuation on errors use:"
Write-Info "  .\run_all_migrations.ps1 -AutoContinue"
Write-Info "Or to skip errors without prompt:"
Write-Info "  .\run_all_migrations.ps1 -SkipErrors"
Write-Host ""

