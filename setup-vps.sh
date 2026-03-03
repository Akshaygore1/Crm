#!/bin/bash

#######################################
# Healthcare CRM - VPS Setup Script
# Run this on a fresh Ubuntu/Debian VPS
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
REPO_URL="${REPO_URL:-}"
DOMAIN="${DOMAIN:-}"
DB_USER="${DB_USER:-crm_user}"
DB_PASSWORD="${DB_PASSWORD:-$(openssl rand -base64 32)}"
DB_NAME="${DB_NAME:-crm_db}"
JWT_SECRET="${JWT_SECRET:-$(openssl rand -base64 64)}"

#######################################
# Pre-flight checks
#######################################
log "Starting Healthcare CRM VPS Setup..."

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    error "Please run as root: sudo bash setup-vps.sh"
fi

# Prompt for required values if not set
if [ -z "$REPO_URL" ]; then
    read -p "Enter your Git repository URL: " REPO_URL
    [ -z "$REPO_URL" ] && error "Repository URL is required"
fi

if [ -z "$DOMAIN" ]; then
    read -p "Enter your domain (or server IP): " DOMAIN
    [ -z "$DOMAIN" ] && DOMAIN=$(curl -s ifconfig.me)
    log "Using domain/IP: $DOMAIN"
fi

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
# Clone Repository
#######################################
APP_DIR="/opt/healthcare-crm"

if [ -d "$APP_DIR" ]; then
    log "Updating existing repository..."
    cd "$APP_DIR"
    git pull
else
    log "Cloning repository..."
    git clone "$REPO_URL" "$APP_DIR"
    cd "$APP_DIR"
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
CORS_ORIGIN=http://$DOMAIN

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
echo "Application URL: http://$DOMAIN"
echo "API Health Check: http://$DOMAIN/health"
echo ""
echo "Database Credentials (save these!):"
echo "  User: $DB_USER"
echo "  Password: $DB_PASSWORD"
echo "  Database: $DB_NAME"
echo ""
echo "JWT Secret (save this!):"
echo "  $JWT_SECRET"
echo ""
echo "Useful commands:"
echo "  View logs:     cd $APP_DIR && docker compose -f docker-compose.prod.yml logs -f"
echo "  Restart:       cd $APP_DIR && docker compose -f docker-compose.prod.yml restart"
echo "  Stop:          cd $APP_DIR && docker compose -f docker-compose.prod.yml down"
echo "  Update:        cd $APP_DIR && git pull && docker compose -f docker-compose.prod.yml up -d --build"
echo ""
echo "========================================"
