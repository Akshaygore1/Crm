# 🚀 Deploy Healthcare CRM in 5 Minutes

The fastest way to get your Healthcare CRM running on a VPS.

## Prerequisites

- Ubuntu/Debian VPS with 2GB+ RAM
- SSH access to your VPS
- 5 minutes of your time

---

## Step 1: Connect to Your VPS

```bash
ssh root@YOUR_VPS_IP
```

Replace `YOUR_VPS_IP` with your actual VPS IP address.

---

## Step 2: Run This One Command

```bash
curl -fsSL https://gitlab.com/Akshaygore2301/crm/-/raw/main/setup-vps.sh | bash
```

Or manually:

```bash
# Clone repository
git clone git@gitlab.com:Akshaygore2301/crm.git /opt/healthcare-crm
cd /opt/healthcare-crm

# Run setup
sudo bash setup-vps.sh
```

**What happens:**

- ✓ Installs Docker
- ✓ Configures firewall
- ✓ Builds your app
- ✓ Starts all services
- ✓ Runs database migrations
- ✓ Generates secure credentials

**Duration:** 5-10 minutes

---

## Step 3: Save Your Credentials

⚠️ **CRITICAL:** The script outputs important credentials. Save them:

```
Database Credentials (save these!):
  User: crm_user
  Password: [random generated]
  Database: crm_db

JWT Secret (save this!):
  [random generated]

Application URL: http://YOUR_VPS_IP
```

---

## Step 4: Verify Deployment

```bash
# On your VPS
bash verify-deployment.sh
```

This runs automated tests to ensure everything is working.

---

## Step 5: Access Your App

Open in browser:

```
http://YOUR_VPS_IP
```

You should see your Healthcare CRM landing page!

---

## Step 6: Create First Admin User

Via API:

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

Or via the frontend - just visit the app and sign up!

---

## 🎉 Done!

Your Healthcare CRM is now live at: `http://YOUR_VPS_IP`

### What's Running

4 Docker containers:

- **PostgreSQL** - Your database
- **API** - Express backend (Node.js)
- **Web** - React frontend (Vite)
- **Nginx** - Reverse proxy

All managed by Docker Compose.

---

## Next Steps

### Immediate

- ✅ Test all features work
- ✅ Create admin accounts for your team
- ✅ Set up regular backups

### Optional (Recommended)

- 🌐 Add your domain name
- 🔒 Install SSL certificate (HTTPS)
- 📊 Set up monitoring
- 🔐 Harden security (disable root SSH)

**Detailed guides:**

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Full deployment guide
- [DEPLOYMENT-CHECKLIST.md](./DEPLOYMENT-CHECKLIST.md) - Step-by-step checklist

---

## Common Commands

```bash
# View logs
docker compose -f docker-compose.prod.yml logs -f

# Restart services
docker compose -f docker-compose.prod.yml restart

# Stop everything
docker compose -f docker-compose.prod.yml down

# Update deployment
cd /opt/healthcare-crm
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

---

## Troubleshooting

**Containers not starting?**

```bash
docker compose -f docker-compose.prod.yml logs
```

**Can't access the app?**

```bash
# Check firewall
sudo ufw status
# Should allow port 80

# Check containers
docker ps
# Should show 4 running containers
```

**Database issues?**

```bash
docker logs healthcare-crm-db
```

For more help, see [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section.

---

## VPS Providers

Recommended providers (all support Ubuntu/Debian):

- **Hetzner** - ~€4/month (~$5) - Best value
- **DigitalOcean** - ~$12/month - Great docs
- **Vultr** - ~$10/month - Good performance
- **Linode** - ~$10/month - Reliable

All you need: **2GB RAM, 1-2 CPU cores**

---

## Security Notes

The setup script automatically:

- ✅ Configures UFW firewall
- ✅ Installs fail2ban
- ✅ Generates secure random passwords
- ✅ Creates 600 permissions on .env file
- ✅ Runs containers as non-root users

**Recommended (do after deployment):**

- Disable root SSH login
- Set up SSH key authentication
- Enable automatic security updates
- Regular backups

See [DEPLOYMENT.md](./DEPLOYMENT.md) Security Hardening section.

---

**Questions?** Check the full guides:

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Complete guide
- [DEPLOYMENT-CHECKLIST.md](./DEPLOYMENT-CHECKLIST.md) - Checklist
- [SETUP.md](./SETUP.md) - Local development

---

**🏥 Healthcare CRM - Ready for production in 5 minutes**
