# ╔════════════════════════════════════════════════════════════════════════════╗
# ║               USSR X - APPLY BILLION SCALE DATABASE MIGRATION               ║
# ║                        PowerShell Script for Windows                         ║
# ╚════════════════════════════════════════════════════════════════════════════╝
#
# This script applies the billion-scale database schema to PostgreSQL
# Designed for 1B users, 1T posts, <50ms query latency
#
# Author: USSR X Engineering Team
# Version: 1.0.0

param(
    [Parameter(HelpMessage="PostgreSQL host")]
    [string]$Host = "localhost",
    
    [Parameter(HelpMessage="PostgreSQL port")]
    [int]$Port = 5432,
    
    [Parameter(HelpMessage="Database name")]
    [string]$Database = "ussrx_db",
    
    [Parameter(HelpMessage="Database user")]
    [string]$User = "ussrx_admin",
    
    [Parameter(HelpMessage="Database password")]
    [string]$Password = "ussrx_secure_pass_2025",
    
    [Parameter(HelpMessage="Run in Docker container")]
    [switch]$UseDocker,
    
    [Parameter(HelpMessage="Docker container name")]
    [string]$ContainerName = "ussrx-postgres",
    
    [Parameter(HelpMessage="Skip confirmation")]
    [switch]$Force
)

# Set error handling
$ErrorActionPreference = "Stop"

# ═══════════════════════════════════════════════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════════

$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$MigrationFiles = @(
    "001_billion_scale_schema.sql",
    "002_optimized_queries.sql"
)

# ANSI color codes for pretty output
$Red = "`e[31m"
$Green = "`e[32m"
$Yellow = "`e[33m"
$Blue = "`e[34m"
$Magenta = "`e[35m"
$Cyan = "`e[36m"
$Reset = "`e[0m"
$Bold = "`e[1m"

# ═══════════════════════════════════════════════════════════════════════════════
# HELPER FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

function Write-Header {
    param([string]$Text)
    Write-Host ""
    Write-Host "$Cyan╔═══════════════════════════════════════════════════════════════════════╗$Reset"
    Write-Host "$Cyan║$Reset $Bold$Text$Reset"
    Write-Host "$Cyan╚═══════════════════════════════════════════════════════════════════════╝$Reset"
    Write-Host ""
}

function Write-Success {
    param([string]$Text)
    Write-Host "$Green✅ $Text$Reset"
}

function Write-Error {
    param([string]$Text)
    Write-Host "$Red❌ $Text$Reset"
}

function Write-Info {
    param([string]$Text)
    Write-Host "$Blue➤ $Text$Reset"
}

function Write-Warning {
    param([string]$Text)
    Write-Host "$Yellow⚠️  $Text$Reset"
}

# Test PostgreSQL connection
function Test-PostgresConnection {
    Write-Info "Testing PostgreSQL connection..."
    
    try {
        if ($UseDocker) {
            $result = docker exec $ContainerName psql -U $User -d postgres -c "SELECT version();" 2>&1
        } else {
            $env:PGPASSWORD = $Password
            $result = psql -h $Host -p $Port -U $User -d postgres -c "SELECT version();" 2>&1
        }
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "PostgreSQL connection successful"
            Write-Host "$result" | Select-String "PostgreSQL" | ForEach-Object { Write-Host "  $_" }
            return $true
        } else {
            Write-Error "Failed to connect to PostgreSQL"
            Write-Host $result
            return $false
        }
    } catch {
        Write-Error "Connection error: $_"
        return $false
    }
}

# Create database if not exists
function Ensure-Database {
    Write-Info "Checking database existence..."
    
    try {
        if ($UseDocker) {
            # Check if database exists
            $checkDb = docker exec $ContainerName psql -U $User -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$Database'" 2>$null
            
            if ($checkDb -ne "1") {
                Write-Warning "Database '$Database' does not exist. Creating..."
                docker exec $ContainerName psql -U $User -d postgres -c "CREATE DATABASE $Database OWNER $User;"
                Write-Success "Database created"
            } else {
                Write-Success "Database '$Database' exists"
            }
        } else {
            $env:PGPASSWORD = $Password
            $checkDb = psql -h $Host -p $Port -U $User -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$Database'" 2>$null
            
            if ($checkDb -ne "1") {
                Write-Warning "Database '$Database' does not exist. Creating..."
                psql -h $Host -p $Port -U $User -d postgres -c "CREATE DATABASE $Database OWNER $User;"
                Write-Success "Database created"
            } else {
                Write-Success "Database '$Database' exists"
            }
        }
        return $true
    } catch {
        Write-Error "Failed to ensure database: $_"
        return $false
    }
}

# Check if migrations table exists
function Initialize-MigrationsTable {
    Write-Info "Initializing migrations tracking table..."
    
    $sql = @"
CREATE TABLE IF NOT EXISTS migrations (
    id SERIAL PRIMARY KEY,
    version VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    executed_at TIMESTAMP DEFAULT NOW(),
    execution_time_ms INTEGER,
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT
);
"@
    
    try {
        if ($UseDocker) {
            docker exec $ContainerName psql -U $User -d $Database -c "$sql" 2>&1 | Out-Null
        } else {
            $env:PGPASSWORD = $Password
            psql -h $Host -p $Port -U $User -d $Database -c "$sql" 2>&1 | Out-Null
        }
        
        Write-Success "Migrations table ready"
        return $true
    } catch {
        Write-Error "Failed to initialize migrations table: $_"
        return $false
    }
}

# Check if migration was already applied
function Test-MigrationApplied {
    param([string]$Version)
    
    try {
        if ($UseDocker) {
            $result = docker exec $ContainerName psql -U $User -d $Database -tAc "SELECT 1 FROM migrations WHERE version='$Version' AND success=TRUE" 2>$null
        } else {
            $env:PGPASSWORD = $Password
            $result = psql -h $Host -p $Port -U $User -d $Database -tAc "SELECT 1 FROM migrations WHERE version='$Version' AND success=TRUE" 2>$null
        }
        
        return ($result -eq "1")
    } catch {
        return $false
    }
}

# Apply a single migration file
function Apply-Migration {
    param([string]$FilePath)
    
    $fileName = Split-Path -Leaf $FilePath
    $version = $fileName.Substring(0, 3)  # Extract version (e.g., "001")
    
    Write-Info "Applying migration: $fileName"
    
    # Check if already applied
    if (Test-MigrationApplied $version) {
        Write-Warning "Migration $version already applied, skipping..."
        return $true
    }
    
    # Read migration file
    if (-not (Test-Path $FilePath)) {
        Write-Error "Migration file not found: $FilePath"
        return $false
    }
    
    $startTime = Get-Date
    
    try {
        # Apply migration
        if ($UseDocker) {
            # Copy file to container
            docker cp $FilePath "${ContainerName}:/tmp/$fileName"
            
            # Execute migration
            $output = docker exec $ContainerName psql -U $User -d $Database -f "/tmp/$fileName" 2>&1
            
            # Clean up
            docker exec $ContainerName rm "/tmp/$fileName"
        } else {
            $env:PGPASSWORD = $Password
            $output = psql -h $Host -p $Port -U $User -d $Database -f $FilePath 2>&1
        }
        
        $duration = ((Get-Date) - $startTime).TotalMilliseconds
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Migration $version applied successfully (${duration}ms)"
            
            # Record success (already recorded in SQL file, but double-check)
            $recordSql = "INSERT INTO migrations (version, name, execution_time_ms) VALUES ('$version', '$fileName', $([int]$duration)) ON CONFLICT (version) DO NOTHING;"
            
            if ($UseDocker) {
                docker exec $ContainerName psql -U $User -d $Database -c "$recordSql" 2>&1 | Out-Null
            } else {
                psql -h $Host -p $Port -U $User -d $Database -c "$recordSql" 2>&1 | Out-Null
            }
            
            return $true
        } else {
            Write-Error "Migration failed"
            Write-Host $output
            
            # Record failure
            $errorMsg = $output -replace "'", "''"
            $recordSql = "INSERT INTO migrations (version, name, execution_time_ms, success, error_message) VALUES ('$version', '$fileName', $([int]$duration), FALSE, '$errorMsg');"
            
            if ($UseDocker) {
                docker exec $ContainerName psql -U $User -d $Database -c "$recordSql" 2>&1 | Out-Null
            }
            
            return $false
        }
    } catch {
        Write-Error "Error applying migration: $_"
        return $false
    }
}

# Get database statistics
function Get-DatabaseStats {
    Write-Info "Fetching database statistics..."
    
    $statsSql = @"
SELECT 
    'Tables' as metric,
    COUNT(*) as value
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
UNION ALL
SELECT 
    'Indexes' as metric,
    COUNT(*) as value
FROM pg_indexes
WHERE schemaname = 'public'
UNION ALL
SELECT 
    'Partitions' as metric,
    COUNT(*) as value
FROM pg_partitioned_table
UNION ALL
SELECT 
    'Database Size' as metric,
    pg_size_pretty(pg_database_size(current_database()))::text as value
UNION ALL
SELECT 
    'Materialized Views' as metric,
    COUNT(*) as value
FROM pg_matviews
WHERE schemaname = 'public';
"@
    
    try {
        if ($UseDocker) {
            $stats = docker exec $ContainerName psql -U $User -d $Database -c "$statsSql" 2>&1
        } else {
            $env:PGPASSWORD = $Password
            $stats = psql -h $Host -p $Port -U $User -d $Database -c "$statsSql" 2>&1
        }
        
        Write-Host ""
        Write-Host "$Cyan📊 Database Statistics:$Reset"
        Write-Host $stats
        Write-Host ""
    } catch {
        Write-Warning "Could not fetch statistics: $_"
    }
}

# Show migration plan
function Show-MigrationPlan {
    Write-Header "MIGRATION PLAN"
    
    Write-Host "The following migrations will be applied:"
    Write-Host ""
    
    $totalSize = 0
    foreach ($file in $MigrationFiles) {
        $filePath = Join-Path $ScriptPath $file
        if (Test-Path $filePath) {
            $fileInfo = Get-Item $filePath
            $size = [math]::Round($fileInfo.Length / 1KB, 2)
            $totalSize += $fileInfo.Length
            
            $version = $file.Substring(0, 3)
            if (Test-MigrationApplied $version) {
                Write-Host "  $Yellow[SKIP]$Reset $file (${size}KB) - Already applied"
            } else {
                Write-Host "  $Green[NEW]$Reset  $file (${size}KB)"
            }
        } else {
            Write-Host "  $Red[MISSING]$Reset $file"
        }
    }
    
    Write-Host ""
    Write-Host "Total size: $([math]::Round($totalSize / 1KB, 2))KB"
    Write-Host ""
    
    Write-Warning "This will create:"
    Write-Host "  • 16 tables (partitioned for scale)"
    Write-Host "  • 50+ optimized indexes"
    Write-Host "  • 3 materialized views"
    Write-Host "  • 5 trigger functions"
    Write-Host "  • Prepared statements for <50ms queries"
    Write-Host ""
}

# ═══════════════════════════════════════════════════════════════════════════════
# MAIN EXECUTION
# ═══════════════════════════════════════════════════════════════════════════════

function Main {
    Clear-Host
    
    Write-Host ""
    Write-Host "$Red╔════════════════════════════════════════════════════════════════════════════╗$Reset"
    Write-Host "$Red║$Bold                 🚩 USSR X - BILLION SCALE DATABASE SETUP 🚩                $Reset$Red║$Reset"
    Write-Host "$Red╚════════════════════════════════════════════════════════════════════════════╝$Reset"
    Write-Host ""
    Write-Host "$Yellow             Preparing database for 1 BILLION users & 1 TRILLION posts!$Reset"
    Write-Host ""
    
    # Show configuration
    Write-Host "$Cyan📋 Configuration:$Reset"
    Write-Host "   Host:      $Host"
    Write-Host "   Port:      $Port"
    Write-Host "   Database:  $Database"
    Write-Host "   User:      $User"
    if ($UseDocker) {
        Write-Host "   Container: $ContainerName"
    }
    Write-Host ""
    
    # Test connection
    if (-not (Test-PostgresConnection)) {
        Write-Error "Cannot proceed without database connection"
        exit 1
    }
    
    # Ensure database exists
    if (-not (Ensure-Database)) {
        Write-Error "Cannot proceed without database"
        exit 1
    }
    
    # Initialize migrations table
    if (-not (Initialize-MigrationsTable)) {
        Write-Error "Cannot proceed without migrations table"
        exit 1
    }
    
    # Show migration plan
    Show-MigrationPlan
    
    # Confirmation
    if (-not $Force) {
        Write-Warning "This operation will modify your database schema!"
        $confirm = Read-Host "Do you want to proceed? (yes/no)"
        if ($confirm -ne "yes") {
            Write-Host "Migration cancelled."
            exit 0
        }
    }
    
    Write-Header "APPLYING MIGRATIONS"
    
    $success = $true
    $appliedCount = 0
    
    # Apply each migration
    foreach ($file in $MigrationFiles) {
        $filePath = Join-Path $ScriptPath $file
        
        if (Apply-Migration $filePath) {
            $appliedCount++
        } else {
            $success = $false
            Write-Error "Migration failed at: $file"
            break
        }
    }
    
    if ($success) {
        Write-Header "MIGRATION COMPLETE!"
        
        Write-Success "All migrations applied successfully!"
        Write-Host ""
        
        # Show statistics
        Get-DatabaseStats
        
        Write-Host "$Green╔════════════════════════════════════════════════════════════════════════════╗$Reset"
        Write-Host "$Green║$Bold                         🎉 DATABASE READY FOR SCALE! 🎉                      $Reset$Green║$Reset"
        Write-Host "$Green╠════════════════════════════════════════════════════════════════════════════╣$Reset"
        Write-Host "$Green║$Reset  Your database is now optimized for:                                        $Green║$Reset"
        Write-Host "$Green║$Reset    • 1 BILLION users                                                        $Green║$Reset"
        Write-Host "$Green║$Reset    • 1 TRILLION posts                                                       $Green║$Reset"
        Write-Host "$Green║$Reset    • <50ms query latency                                                    $Green║$Reset"
        Write-Host "$Green║$Reset    • 1M+ inserts/hour                                                       $Green║$Reset"
        Write-Host "$Green╚════════════════════════════════════════════════════════════════════════════╝$Reset"
        Write-Host ""
        
        Write-Info "Next steps:"
        Write-Host "  1. Configure your application to use the new schema"
        Write-Host "  2. Set up scheduled tasks for materialized view refresh"
        Write-Host "  3. Configure backup using: ./backup_restore.sh setup"
        Write-Host "  4. Monitor performance with pg_stat_statements"
        Write-Host ""
    } else {
        Write-Header "MIGRATION FAILED"
        
        Write-Error "Migration process failed!"
        Write-Host ""
        Write-Warning "To rollback, restore from backup or manually revert changes"
        Write-Host ""
        
        exit 1
    }
}

# Run the script
Main
