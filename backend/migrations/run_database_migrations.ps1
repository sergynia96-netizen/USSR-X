# ============================================================================
# USSR X - Additional Database Migrations Runner
# Executes migrations from backend/database/migrations/
# WARNING: These migrations may conflict with main migrations!
# ============================================================================

# Script parameters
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
$DB_NAME = "ussrx_db"
$DB_USER = "ussrx_admin"
$DB_PASSWORD = "ussrx_secure_pass_2025"
$MIGRATIONS_DIR = Join-Path $PSScriptRoot "..\database\migrations"

# Migration files in execution order
# WARNING: Check for conflicts with main migrations before running!
$MIGRATIONS = @(
    "001_fix_communities.sql",                    # Fix communities table
    # "001_recreate_communities.sql",             # Alternative: recreate communities (choose one!)
    "002_add_performance_indexes.sql",            # Performance indexes (may duplicate 014_performance_indexes.sql)
    "003_add_activitypub_tables.sql",            # ActivityPub tables (may duplicate 002_add_activitypub_support.sql)
    "004_optimize_queries.sql",                  # Query optimizations (may duplicate 002_optimized_queries.sql)
    "005_add_federation_moderation.sql",         # Federation moderation
    "006_migrate_users_to_activitypub.sql"       # Migrate users to ActivityPub
)

Write-Host ""
Write-Host "============================================================================" -ForegroundColor Yellow
Write-Host "USSR X - Additional Database Migrations Runner" -ForegroundColor Yellow
Write-Host "============================================================================" -ForegroundColor Yellow
Write-Host ""
Write-WarningMsg "WARNING: These migrations may conflict with main migrations!"
Write-WarningMsg "Make sure you have reviewed MIGRATION_ANALYSIS.md before proceeding."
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
Write-Host "Starting additional migrations execution" -ForegroundColor Yellow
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
    Write-Host "ALL ADDITIONAL MIGRATIONS EXECUTED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "============================================================================" -ForegroundColor Green
    Write-Host ""
    Write-Success "Additional migrations completed!"
} else {
    Write-Host "============================================================================" -ForegroundColor Red
    Write-Host "EXECUTION COMPLETED WITH ERRORS" -ForegroundColor Red
    Write-Host "============================================================================" -ForegroundColor Red
    Write-Host ""
    Write-WarningMsg "Check logs above for error details"
}

Write-Host ""

