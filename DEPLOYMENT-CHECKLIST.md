# 🚀 Quick Deployment Checklist

Use this checklist when deploying Healthcare CRM to VPS.

## Pre-Deployment

- [ ] VPS provisioned (Ubuntu 20.04/22.04 or Debian 10/11)
- [ ] VPS has minimum 2GB RAM, 1-2 CPU cores
- [ ] SSH access configured (root or sudo user)
- [ ] VPS public IP address noted: `________________`
- [ ] Git repository accessible from VPS
- [ ] (Optional) Domain purchased and DNS ready

## Deployment Steps

### 1. Connect to VPS

```bash
ssh root@YOUR_VPS_IP
```

- [ ] Successfully connected to VPS

### 2. Clone Repository

```bash
cd /opt
git clone git@gitlab.com:Akshaygore2301/crm.git healthcare-crm
cd healthcare-crm
```

- [ ] Repository cloned successfully
- [ ] In `/opt/healthcare-crm` directory

### 3. Run Deployment Script

```bash
sudo bash setup-vps.sh
```

- [ ] Script started without errors
- [ ] Docker installed successfully
- [ ] Firewall configured
- [ ] Containers built successfully
- [ ] All 4 containers started

### 4. Save Credentials

**⚠️ CRITICAL - Save these immediately:**

Database Credentials:

- User: `________________`
- Password: `________________`
- Database: `________________`

JWT Secret:

- `________________`

- [ ] All credentials saved securely

### 5. Verify Deployment

```bash
bash verify-deployment.sh
```

- [ ] Verification script passed all tests
- [ ] All containers running
- [ ] Health check returns OK
- [ ] Database accessible

## Post-Deployment

### Access Application

```bash
# In browser, visit:
http://YOUR_VPS_IP
```

- [ ] Frontend loads successfully
- [ ] Health check accessible: `http://YOUR_VPS_IP/health`

### Create First Admin User

```bash
curl -X POST http://YOUR_VPS_IP/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!",
    "name": "Admin User",
    "role": "admin"
  }'
```

- [ ] Admin user created
- [ ] Login successful
- [ ] Can access dashboard

### Update Environment (if needed)

```bash
cd /opt/healthcare-crm
nano .env
# Update CORS_ORIGIN if you have a domain
docker compose -f docker-compose.prod.yml restart api
```

- [ ] Environment variables updated (if needed)
- [ ] Services restarted

## Security Hardening (Recommended)

### Disable Root SSH

```bash
adduser deploy
usermod -aG sudo deploy
# Test new user in another terminal first!
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
sudo systemctl restart sshd
```

- [ ] Non-root user created
- [ ] Sudo access verified
- [ ] Root login disabled (after testing!)

### Set Up SSH Keys

```bash
# On local machine:
ssh-copy-id deploy@YOUR_VPS_IP
# Test login without password
# Then disable password auth
```

- [ ] SSH key authentication working
- [ ] Password authentication disabled (optional)

### Enable Auto-Updates

```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

- [ ] Automatic security updates enabled

## Optional Enhancements

### Add Domain & SSL

- [ ] Domain DNS A record pointing to VPS IP
- [ ] DNS propagation verified (nslookup yourdomain.com)
- [ ] SSL certificate installed (Let's Encrypt)
- [ ] HTTPS working
- [ ] HTTP redirects to HTTPS
- [ ] CORS_ORIGIN updated to https://yourdomain.com

### Set Up Backups

```bash
# Create backup script
sudo nano /opt/backup-crm.sh
# Add to cron
crontab -e
# 0 2 * * * /opt/backup-crm.sh
```

- [ ] Backup script created
- [ ] Cron job scheduled
- [ ] Test backup works
- [ ] Backup storage location configured

### Set Up Monitoring

- [ ] Uptime monitoring configured (UptimeRobot, etc.)
- [ ] Log aggregation set up (if needed)
- [ ] Alert notifications configured

## Maintenance Commands

```bash
# View logs
docker compose -f docker-compose.prod.yml logs -f

# Restart services
docker compose -f docker-compose.prod.yml restart

# Update deployment
cd /opt/healthcare-crm
git pull
docker compose -f docker-compose.prod.yml up -d --build

# Backup database
docker exec healthcare-crm-db pg_dump -U crm_user crm_db > backup.sql

# Run migrations
docker exec healthcare-crm-api pnpm migrate:up
```

## Troubleshooting

If something goes wrong:

1. **Check logs:**

   ```bash
   docker compose -f docker-compose.prod.yml logs
   ```

2. **Verify containers:**

   ```bash
   docker ps -a
   ```

3. **Check resources:**

   ```bash
   docker stats
   free -h
   df -h
   ```

4. **Restart everything:**

   ```bash
   cd /opt/healthcare-crm
   docker compose -f docker-compose.prod.yml restart
   ```

5. **Nuclear option (rebuild from scratch):**
   ```bash
   cd /opt/healthcare-crm
   docker compose -f docker-compose.prod.yml down -v
   docker compose -f docker-compose.prod.yml build --no-cache
   docker compose -f docker-compose.prod.yml up -d
   docker exec healthcare-crm-api pnpm migrate:up
   ```

## Support

- **Local Development Guide:** [SETUP.md](./SETUP.md)
- **Full Deployment Guide:** [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Docker Compose:** [docker-compose.prod.yml](./docker-compose.prod.yml)
- **Setup Script:** [setup-vps.sh](./setup-vps.sh)

---

## Success Criteria

Your deployment is successful when:

✅ All containers are running (`docker ps` shows 4 healthy containers)
✅ Health endpoint returns OK (`curl http://YOUR_IP/health`)
✅ Frontend loads in browser
✅ Can register and login users
✅ Database migrations completed
✅ Firewall configured correctly
✅ All credentials saved securely

## Next Steps After Deployment

1. **Immediate:**
   - Create admin accounts for your team
   - Import initial data (if migrating)
   - Test all critical workflows

2. **Within 24 hours:**
   - Set up automated backups
   - Configure monitoring/alerts
   - Document any custom configurations

3. **Within 1 week:**
   - Add domain name + SSL
   - Review security settings
   - Performance tune if needed
   - Train users on the system

4. **Ongoing:**
   - Monitor application logs
   - Keep system updated
   - Regular database backups
   - Review security logs

---

**Last Updated:** March 3, 2025
**Version:** 1.0.0
