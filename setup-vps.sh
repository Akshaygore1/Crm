#!/bin/bash

#######################################
# Healthcare CRM - VPS Setup Script
# Run this on a fresh Ubuntu/Debian VPS
# For already cloned projects
#######################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log() { echo -e "${GREEN}[INFO]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

#######################################
# Configuration - EDIT THESE VALUES
#######################################
DB_USER="${DB_USER:-crm_user}"
DB_PASSWORD="${DB_PASSWORD:-$(openssl rand -hex 32)}"
DB_NAME="${DB_NAME:-crm_db}"
JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"
JWT_REFRESH_SECRET="${JWT_REFRESH_SECRET:-$(openssl rand -hex 32)}"

#######################################
# Pre-flight checks
#######################################
log "Starting Healthcare CRM VPS Setup..."

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    error "Please run as root: sudo bash setup-vps.sh"
fi

# Get VPS IP
VPS_IP=$(curl -s ifconfig.me)
log "VPS IP: $VPS_IP"

#######################################
# System Setup
#######################################
log "Updating system packages..."
apt-get update -qq
apt-get upgrade -y -qq

log "Installing required packages..."
apt-get install -y -qq \
    curl \
    git \
    ufw \
    fail2ban \
    htop

#######################################
# Swap Setup (for 1GB RAM VPS)
#######################################
if [ ! -f /swapfile ]; then
    log "Creating 1GB swap file..."
    fallocate -l 1G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
    
    # Optimize swap settings
    echo 'vm.swappiness=10' >> /etc/sysctl.conf
    echo 'vm.vfs_cache_pressure=50' >> /etc/sysctl.conf
    sysctl -p
    log "Swap configured successfully"
else
    log "Swap already exists, skipping..."
fi

#######################################
# Docker Installation
#######################################
if ! command -v docker &> /dev/null; then
    log "Installing Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
    log "Docker installed successfully"
else
    log "Docker already installed, skipping..."
fi

# Install Docker Compose plugin if not present
if ! docker compose version &> /dev/null; then
    log "Installing Docker Compose plugin..."
    apt-get install -y -qq docker-compose-plugin
fi

#######################################
# Firewall Setup
#######################################
log "Configuring firewall..."
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow http
ufw allow https
ufw --force enable
log "Firewall configured (SSH, HTTP, HTTPS allowed)"

#######################################
# Fail2ban Setup
#######################################
log "Configuring fail2ban..."
systemctl enable fail2ban
systemctl start fail2ban

#######################################
# Project Directory Setup
#######################################
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

log "Using project directory: $APP_DIR"
cd "$APP_DIR"

# Verify docker-compose.prod.yml exists
if [ ! -f "$APP_DIR/docker-compose.prod.yml" ]; then
    error "docker-compose.prod.yml not found in $APP_DIR"
fi

#######################################
# Environment Configuration
#######################################
log "Creating environment file..."
cat > "$APP_DIR/.env" << EOF
# Database
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
DB_NAME=$DB_NAME

# API
JWT_SECRET=$JWT_SECRET
JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET
CORS_ORIGIN=http://$VPS_IP

# Frontend
VITE_API_URL=/api
EOF

chmod 600 "$APP_DIR/.env"
log "Environment file created"

#######################################
# Build and Deploy
#######################################
log "Building and starting containers..."
cd "$APP_DIR"
docker compose -f docker-compose.prod.yml down 2>/dev/null || true
docker compose -f docker-compose.prod.yml build --no-cache
docker compose -f docker-compose.prod.yml up -d

#######################################
# Wait for services to be healthy
#######################################
log "Waiting for services to start..."
sleep 10

# Check if containers are running
if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    log "Containers are running!"
else
    error "Some containers failed to start. Check logs with: docker compose -f docker-compose.prod.yml logs"
fi

#######################################
# Run Database Migrations
#######################################
log "Running database migrations..."
sleep 5  # Give DB a bit more time to be fully ready

# Run migrations inside the API container
if docker exec healthcare-crm-api bun run db:migrate; then
    log "Database migrations completed successfully"
else
    warn "Migration failed. You may need to run manually: docker exec healthcare-crm-api bun run db:migrate"
fi

#######################################
# Cleanup
#######################################
log "Cleaning up unused Docker resources..."
docker system prune -f

#######################################
# Summary
#######################################
echo ""
echo "========================================"
echo -e "${GREEN}Healthcare CRM Setup Complete!${NC}"
echo "========================================"
echo ""
echo "Application URL: http://$VPS_IP"
echo "API Health Check: http://$VPS_IP/health"
echo ""
echo "Database Credentials (save these!):"
echo "  User: $DB_USER"
echo "  Password: $DB_PASSWORD"
echo "  Database: $DB_NAME"
echo ""
echo "JWT Secrets (save these!):"
echo "  JWT_SECRET: $JWT_SECRET"
echo "  JWT_REFRESH_SECRET: $JWT_REFRESH_SECRET"
echo ""
echo "Useful commands:"
echo "  View logs:        cd $APP_DIR && docker compose -f docker-compose.prod.yml logs -f"
echo "  View API logs:    docker logs healthcare-crm-api -f"
echo "  Restart:          cd $APP_DIR && docker compose -f docker-compose.prod.yml restart"
echo "  Stop:             cd $APP_DIR && docker compose -f docker-compose.prod.yml down"
echo "  Rebuild:          cd $APP_DIR && docker compose -f docker-compose.prod.yml up -d --build"
echo "  Run migrations:   docker exec healthcare-crm-api bun run db:migrate"
echo "  Database backup:  docker exec healthcare-crm-db pg_dump -U $DB_USER $DB_NAME > backup.sql"
echo ""
echo "Next steps:"
echo "  1. Register first user:  curl -X POST http://$VPS_IP/api/auth/register -H 'Content-Type: application/json' -d '{\"email\":\"admin@example.com\",\"password\":\"SecurePass123\",\"name\":\"Admin\",\"role\":\"admin\"}'"
echo "  2. Configure domain (optional)"
echo "  3. Set up SSL certificate (optional)"
echo ""
echo "========================================"
