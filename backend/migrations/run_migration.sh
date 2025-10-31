#!/bin/bash
# Русский: Script для запуска database migrations

set -e  # Exit on error

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "============================================"
echo "USSR X - Database Migration Script"
echo "============================================"
echo ""

# Load environment variables if .env exists
if [ -f ../.env ]; then
    echo "📂 Loading .env file..."
    export $(cat ../.env | grep -v '^#' | xargs)
fi

# Default values
DB_HOST=${POSTGRES_HOST:-localhost}
DB_PORT=${POSTGRES_PORT:-5432}
DB_NAME=${POSTGRES_DB:-ussr_x}
DB_USER=${POSTGRES_USER:-postgres}

echo "Database Configuration:"
echo "  Host: $DB_HOST"
echo "  Port: $DB_PORT"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo ""

# Function to check if psql is installed
check_psql() {
    if ! command -v psql &> /dev/null; then
        echo -e "${RED}❌ Error: psql not found. Please install PostgreSQL client.${NC}"
        exit 1
    fi
}

# Function to test connection
test_connection() {
    echo "🔌 Testing database connection..."
    PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "\q" 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Connection successful${NC}"
    else
        echo -e "${RED}❌ Connection failed. Check your credentials.${NC}"
        exit 1
    fi
}

# Function to create database if not exists
create_database() {
    echo ""
    echo "📦 Checking if database exists..."
    PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1
    
    if [ $? -eq 0 ]; then
        echo -e "${YELLOW}⚠️  Database '$DB_NAME' already exists${NC}"
        read -p "Do you want to drop and recreate it? (y/N): " confirm
        if [ "$confirm" == "y" ] || [ "$confirm" == "Y" ]; then
            echo "🗑️  Dropping database..."
            PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
            echo "📦 Creating database..."
            PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;"
            echo -e "${GREEN}✅ Database created${NC}"
        else
            echo "Keeping existing database..."
        fi
    else
        echo "📦 Creating database..."
        PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;"
        echo -e "${GREEN}✅ Database created${NC}"
    fi
}

# Function to apply migration
apply_migration() {
    local schema_file=$1
    echo ""
    echo "🚀 Applying migration: $schema_file"
    PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $schema_file
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Migration applied successfully${NC}"
    else
        echo -e "${RED}❌ Migration failed${NC}"
        exit 1
    fi
}

# Function to verify migration
verify_migration() {
    echo ""
    echo "🔍 Verifying migration..."
    
    # Check tables
    local table_count=$(PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';")
    echo "  Tables created: $table_count"
    
    # Check test data
    local user_count=$(PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;")
    echo "  Test users: $user_count"
    
    local post_count=$(PGPASSWORD=$POSTGRES_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM posts;")
    echo "  Test posts: $post_count"
    
    echo -e "${GREEN}✅ Migration verified${NC}"
}

# Main menu
show_menu() {
    echo ""
    echo "Choose migration type:"
    echo "  1) Basic Schema (init_schema.sql)"
    echo "  2) Advanced Schema (init_schema_advanced.sql) [RECOMMENDED]"
    echo "  3) Test Connection Only"
    echo "  4) Exit"
    echo ""
    read -p "Enter choice [1-4]: " choice
    
    case $choice in
        1)
            apply_migration "init_schema.sql"
            verify_migration
            ;;
        2)
            apply_migration "init_schema_advanced.sql"
            verify_migration
            ;;
        3)
            echo "Connection test completed."
            ;;
        4)
            echo "Exiting..."
            exit 0
            ;;
        *)
            echo -e "${RED}Invalid choice${NC}"
            show_menu
            ;;
    esac
}

# Main execution
main() {
    check_psql
    test_connection
    create_database
    show_menu
    
    echo ""
    echo "============================================"
    echo -e "${GREEN}🎉 Migration completed successfully!${NC}"
    echo "============================================"
    echo ""
    echo "Next steps:"
    echo "  1. Start backend: cd backend && npm start"
    echo "  2. Test API: curl http://localhost:3000/health"
    echo "  3. View docs: cat backend/README-API-ADVANCED.md"
}

# Run main function
main

