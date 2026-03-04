# 🚀 VPS Deployment Guide

Complete guide to deploy Healthcare CRM to your VPS (Ubuntu/Debian).

## 📋 Prerequisites

Before starting, ensure you have:

- ✅ **VPS Access**: SSH credentials for your Ubuntu 20.04/22.04 or Debian 10/11 server
- ✅ **VPS Specs**: Minimum 2GB RAM, 1-2 CPU cores (recommended)
- ✅ **Root Access**: Ability to run `sudo` commands
- ✅ **Git Access**: SSH key or credentials for GitLab (git@gitlab.com:Akshaygore2301/crm.git)

## 🎯 Quick Deploy (Automated)

### Step 1: Connect to Your VPS

```bash
ssh root@YOUR_VPS_IP
# Or with a specific user:
ssh your-username@YOUR_VPS_IP
```

### Step 2: Clone the Repository

```bash
# Install git if not present
apt update && apt install -y git

# Clone to /opt directory (recommended)
cd /opt
git clone git@gitlab.com:Akshaygore2301/crm.git healthcare-crm
cd healthcare-crm
```

**Alternative - Upload via rsync** (if you can't clone):

```bash
# From your LOCAL machine:
rsync -avz --exclude 'node_modules' --exclude '.git' \
  /Users/akshay/Desktop/crm/ \
  root@YOUR_VPS_IP:/opt/healthcare-crm/
```

### Step 3: Run Automated Setup

```bash
cd /opt/healthcare-crm
sudo bash setup-vps.sh
```

**What this script does:**

- Updates system packages
- Installs Docker & Docker Compose
- Sets up firewall (allows SSH, HTTP, HTTPS)
- Configures fail2ban for security
- Creates 1GB swap file (for low-RAM VPS)
- Generates secure credentials (DB password, JWT secret)
- Builds Docker images
- Starts all services
- Runs database migrations
- Displays access information

**Duration:** ~5-10 minutes

### Step 4: Save Your Credentials

⚠️ **CRITICAL**: The script will output important credentials. **Save them immediately**:

```
Database Credentials (save these!):
  User: crm_user
  Password: <randomly generated>
  Database: crm_db

JWT Secret (save this!):
  <randomly generated>
```

### Step 5: Verify Deployment

```bash
# Check all containers are running
docker ps

# Should show 4 containers:
# - healthcare-crm-db (postgres)
# - healthcare-crm-api (api)
# - healthcare-crm-web (web)
# - healthcare-crm-proxy (nginx)

# Test the application
curl http://YOUR_VPS_IP/health
# Should return: {"status":"ok","timestamp":"..."}
```

### Step 6: Access Your Application

Open in browser:

- **Application**: `http://YOUR_VPS_IP`
- **Health Check**: `http://YOUR_VPS_IP/health`

---

## 🔐 Create First Admin User

Register your first admin user via API:

```bash
curl -X POST http://YOUR_VPS_IP/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yourdomain.com",
    "password": "YourSecurePassword123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

**Response:**

```json
{
  "user": {
    "id": "...",
    "email": "admin@yourdomain.com",
    "name": "Admin User",
    "role": "admin"
  },
  "accessToken": "...",
  "refreshToken": "..."
}
```

Save the tokens to log in via the frontend.

---

## 🔧 Post-Deployment Configuration

### Update CORS for Production

If you have a domain name, update CORS:

```bash
cd /opt/healthcare-crm
nano .env
# Update: CORS_ORIGIN=http://yourdomain.com

# Restart API
docker compose -f docker-compose.prod.yml restart api
```

### Set Up Environment Variables

The `.env` file is automatically created by the script. To customize:

```bash
cd /opt/healthcare-crm
nano .env
```

**Available variables:**

```env
# Database
DB_USER=crm_user
DB_PASSWORD=<generated>
DB_NAME=crm_db

# API
JWT_SECRET=<generated>
CORS_ORIGIN=http://YOUR_VPS_IP

# Frontend
VITE_API_URL=/api
```

After changes, restart:

```bash
docker compose -f docker-compose.prod.yml restart
```

---

## 🛡️ Security Hardening (Recommended)

### 1. Disable Root SSH Login

```bash
# Create a non-root user
adduser deploy
usermod -aG sudo deploy

# Test SSH with new user (in a NEW terminal, don't close root session yet!)
ssh deploy@YOUR_VPS_IP

# Once confirmed working, disable root login:
nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
systemctl restart sshd
```

### 2. Set Up SSH Key Authentication

```bash
# On your LOCAL machine, generate SSH key:
ssh-keygen -t ed25519 -C "your_email@example.com"

# Copy to VPS:
ssh-copy-id deploy@YOUR_VPS_IP

# Test login (should not ask for password)
ssh deploy@YOUR_VPS_IP

# Disable password authentication:
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
sudo systemctl restart sshd
```

### 3. Regular Security Updates

```bash
# Manual updates
sudo apt update && sudo apt upgrade -y

# Automatic security updates (optional)
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

---

## 🌐 Adding Domain & SSL (Optional)

### Step 1: Configure DNS

Point your domain's DNS to your VPS:

**DNS Records:**

```
Type: A
Name: @ (or yourdomain.com)
Value: YOUR_VPS_IP
TTL: 3600

Type: A
Name: www
Value: YOUR_VPS_IP
TTL: 3600
```

Wait for DNS propagation (5-30 minutes).

### Step 2: Install Certbot for SSL

```bash
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Stop nginx proxy temporarily
cd /opt/healthcare-crm
docker compose -f docker-compose.prod.yml stop proxy

# Install system nginx temporarily
sudo apt install -y nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Remove system nginx
sudo apt remove -y nginx
```

### Step 3: Update nginx-proxy.conf for HTTPS

```bash
cd /opt/healthcare-crm
nano nginx-proxy.conf
```

Add SSL configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # ... rest of your config
}
```

### Step 4: Update docker-compose.prod.yml

Mount SSL certificates:

```yaml
proxy:
  volumes:
    - ./nginx-proxy.conf:/etc/nginx/conf.d/default.conf:ro
    - /etc/letsencrypt:/etc/letsencrypt:ro # Add this line
  ports:
    - "80:80"
    - "443:443" # Add this line
```

### Step 5: Update Environment & Restart

```bash
# Update CORS
nano .env
# Set: CORS_ORIGIN=https://yourdomain.com

# Restart services
docker compose -f docker-compose.prod.yml up -d
```

---

## 📊 Monitoring & Maintenance

### View Logs

```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker logs healthcare-crm-api -f
docker logs healthcare-crm-web -f
docker logs healthcare-crm-db -f
docker logs healthcare-crm-proxy -f
```

### Check Resource Usage

```bash
# Container stats
docker stats

# System resources
htop
free -h
df -h
```

### Restart Services

```bash
cd /opt/healthcare-crm

# Restart all services
docker compose -f docker-compose.prod.yml restart

# Restart specific service
docker compose -f docker-compose.prod.yml restart api
docker compose -f docker-compose.prod.yml restart web
```

### Update Deployment

```bash
cd /opt/healthcare-crm

# Pull latest code
git pull origin main

# Rebuild and restart
docker compose -f docker-compose.prod.yml up -d --build

# Run new migrations (if any)
docker exec healthcare-crm-api pnpm migrate:up
```

---

## 💾 Database Management

### Backup Database

```bash
# Create backup
docker exec healthcare-crm-db pg_dump -U crm_user crm_db > backup_$(date +%Y%m%d).sql

# Compress backup
gzip backup_$(date +%Y%m%d).sql
```

### Restore Database

```bash
# Restore from backup
docker exec -i healthcare-crm-db psql -U crm_user -d crm_db < backup_20250303.sql
```

### Connect to Database

```bash
# Via psql
docker exec -it healthcare-crm-db psql -U crm_user -d crm_db

# Common queries:
# List tables: \dt
# Describe table: \d users
# Count users: SELECT COUNT(*) FROM users;
# Exit: \q
```

### Run Migrations

```bash
# Run pending migrations
docker exec healthcare-crm-api pnpm migrate:up

# Rollback last migration
docker exec healthcare-crm-api pnpm migrate:down

# Create new migration
docker exec healthcare-crm-api pnpm migrate:create migration_name
```

---

## 🐛 Troubleshooting

### Containers Won't Start

```bash
# Check logs
docker compose -f docker-compose.prod.yml logs

# Check specific container
docker logs healthcare-crm-api --tail 100

# Rebuild from scratch
docker compose -f docker-compose.prod.yml down -v
docker compose -f docker-compose.prod.yml build --no-cache
docker compose -f docker-compose.prod.yml up -d
```

### Database Connection Issues

```bash
# Test database connectivity
docker exec healthcare-crm-db psql -U crm_user -d crm_db -c "SELECT 1"

# Check database logs
docker logs healthcare-crm-db

# Restart database
docker compose -f docker-compose.prod.yml restart postgres
```

### API Not Responding

```bash
# Check API logs
docker logs healthcare-crm-api -f

# Check if API container is running
docker ps | grep api

# Restart API
docker compose -f docker-compose.prod.yml restart api

# Check environment variables
docker exec healthcare-crm-api env | grep -E "DATABASE_URL|JWT_SECRET|CORS"
```

### Frontend Not Loading

```bash
# Check web container
docker logs healthcare-crm-web

# Check nginx proxy
docker logs healthcare-crm-proxy

# Test if nginx is serving files
docker exec healthcare-crm-proxy ls -la /usr/share/nginx/html
```

### Out of Memory

```bash
# Check memory usage
free -h

# Verify swap is active
swapon --show

# Clean Docker resources
docker system prune -a -f

# Restart services
docker compose -f docker-compose.prod.yml restart
```

### Port Conflicts

```bash
# Check what's using port 80
sudo netstat -tulpn | grep :80

# Check all Docker ports
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

---

## 🔄 Common Commands Reference

```bash
# Navigate to project
cd /opt/healthcare-crm

# View status
docker compose -f docker-compose.prod.yml ps

# Start services
docker compose -f docker-compose.prod.yml up -d

# Stop services
docker compose -f docker-compose.prod.yml down

# Restart services
docker compose -f docker-compose.prod.yml restart

# View logs (all)
docker compose -f docker-compose.prod.yml logs -f

# View logs (specific)
docker logs healthcare-crm-api -f

# Rebuild and restart
docker compose -f docker-compose.prod.yml up -d --build

# Execute command in container
docker exec healthcare-crm-api <command>

# Interactive shell in container
docker exec -it healthcare-crm-api sh

# Clean up unused resources
docker system prune -f

# Database backup
docker exec healthcare-crm-db pg_dump -U crm_user crm_db > backup.sql

# Run migrations
docker exec healthcare-crm-api pnpm migrate:up
```

---

## 📈 Performance Optimization

### For 1GB RAM VPS

The script already creates a 1GB swap file. Additional optimizations:

```bash
# Limit Docker log size
nano /etc/docker/daemon.json
```

Add:

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

Restart Docker:

```bash
sudo systemctl restart docker
cd /opt/healthcare-crm
docker compose -f docker-compose.prod.yml up -d
```

### For 2GB+ RAM VPS

You're good to go! The default configuration is optimized for this.

---

## 🆘 Getting Help

If you encounter issues:

1. **Check logs**: `docker compose -f docker-compose.prod.yml logs -f`
2. **Verify containers**: `docker ps -a`
3. **Check resources**: `docker stats`, `free -h`, `df -h`
4. **Review this guide**: Common issues are documented above
5. **Check Docker docs**: https://docs.docker.com

---

## ✅ Success Checklist

After deployment, verify:

- [ ] All 4 containers are running (`docker ps`)
- [ ] Health check returns OK (`curl http://YOUR_IP/health`)
- [ ] Frontend loads in browser (`http://YOUR_IP`)
- [ ] Can register a user (via API or frontend)
- [ ] Can log in with registered user
- [ ] Database migrations completed successfully
- [ ] Firewall is configured (SSH, HTTP, HTTPS allowed)
- [ ] Credentials are saved securely
- [ ] (Optional) Domain is pointing to VPS
- [ ] (Optional) SSL certificate is installed

---

## 🎉 Next Steps

Your Healthcare CRM is now live! Consider:

1. **Set up automatic backups** (database + `.env` file)
2. **Configure monitoring** (uptime, logs, alerts)
3. **Add domain name** and SSL certificate
4. **Set up CI/CD** for automated deployments
5. **Create additional admin/doctor accounts**
6. **Customize branding** and settings
7. **Import initial patient data** (if migrating)

---

**🏥 Healthcare CRM - Built for medical professionals**

For local development setup, see the "Quick Start" section in [README.md](./README.md)
