# 🚀 Quick Setup Guide

Follow these steps to get your Healthcare CRM up and running in minutes.

## Step 1: Install pnpm (if not installed)

```bash
npm install -g pnpm
```

## Step 2: Install Dependencies

```bash
pnpm install
```

This will install all dependencies across the monorepo.

## Step 3: Set Up Environment Variables

### Backend
```bash
cd apps/api
cp .env.example .env
```

**Important:** Update `JWT_SECRET` and `JWT_REFRESH_SECRET` in `apps/api/.env` with secure random strings.

### Frontend
```bash
cd apps/web
cp .env.example .env
```

The default values should work for local development.

## Step 4: Start PostgreSQL Database

```bash
docker-compose up -d
```

**Verify database is running:**
```bash
docker ps
```

You should see two containers:
- `healthcare-crm-db` (PostgreSQL)
- `healthcare-crm-pgadmin` (pgAdmin)

**Access pgAdmin** (optional):
- URL: http://localhost:5050
- Email: admin@crm.local
- Password: admin

## Step 5: Run Database Migrations

```bash
pnpm --filter api migrate:up
```

This will create the necessary tables (users, patients, appointments).

## Step 6: Start Development Servers

```bash
pnpm dev
```

This single command starts both frontend and backend:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health

## ✅ Verify Everything Works

### Test the Frontend
1. Open http://localhost:5173
2. You should see the beautiful landing page

### Test the Backend
```bash
curl http://localhost:3001/health
```

Response should be:
```json
{"status":"ok","timestamp":"2024-..."}
```

### Test API Endpoints

**Register a user:**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "password": "password123",
    "name": "Dr. Smith",
    "role": "doctor"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "password": "password123"
  }'
```

## 🛠️ Common Commands

### Start Everything
```bash
pnpm dev
```

### Start Frontend Only
```bash
pnpm --filter web dev
```

### Start Backend Only
```bash
pnpm --filter api dev
```

### Build for Production
```bash
pnpm build
```

### Stop Database
```bash
docker-compose down
```

### Reset Database
```bash
docker-compose down -v  # Remove volumes
docker-compose up -d
pnpm --filter api migrate:up
```

## 🐛 Troubleshooting

### Port Already in Use
If ports 5173 or 3001 are already in use, you can change them:
- Frontend: Edit `apps/web/vite.config.ts`
- Backend: Edit `apps/api/.env` (PORT variable)

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps

# View database logs
docker logs healthcare-crm-db

# Restart database
docker-compose restart postgres
```

### Migration Issues
```bash
# Rollback last migration
pnpm --filter api migrate:down

# Re-run migrations
pnpm --filter api migrate:up
```

### TypeScript Errors
```bash
# Type check all packages
pnpm type-check

# Rebuild TypeScript
pnpm build
```

## 📚 Next Steps

1. **Explore the API**: Check `apps/api/README.md` for detailed API documentation
2. **Customize the Design**: Edit components in `apps/web/src/components/`
3. **Add Features**: Use the existing patterns in services, controllers, and repositories
4. **Configure Production**: Update environment variables for your deployment environment

## 🎉 You're All Set!

Your Healthcare CRM monorepo is now running. Happy coding!

For more details, see the main [README.md](./README.md).
