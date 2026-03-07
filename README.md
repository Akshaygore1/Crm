# Healthcare CRM Monorepo

A production-ready, full-stack healthcare CRM system built with modern technologies for private practice physicians. This monorepo contains a complete patient management and appointment scheduling system with a beautiful, minimal landing page.

## 🏗️ Project Structure

```
healthcare-crm/
├── frontend/               # React frontend (Vite + Tailwind + Framer Motion)
├── backend/                # Express backend (Node.js + TypeScript + PostgreSQL)
├── docker-compose.yml      # PostgreSQL + pgAdmin
├── docker-compose.prod.yml # Production Docker configuration
├── nginx-proxy.conf        # Nginx configuration
└── DEPLOYMENT.md           # Deployment documentation
```

## ✨ Features

### Backend (API)

- 🔐 **JWT Authentication** - Secure login/register with refresh tokens
- 👥 **Patient Management** - Complete CRUD with search and pagination
- 📅 **Appointment Scheduling** - Create, update, and manage appointments
- 📋 **Medicines Management** - Medicine catalog with categories and forms
- 🏥 **Prescription Management** - Create and manage patient prescriptions
- 🛡️ **Security** - Helmet, CORS, rate limiting, input validation (Zod)
- 🏗️ **Architecture** - Layered (Controllers → Services → Repositories)
- 📊 **Database** - PostgreSQL with Drizzle ORM and type-safe queries
- ✅ **Type Safety** - Full TypeScript with shared types across monorepo

### Frontend (Web)

- 🎨 **Minimal & Elegant Design** - Refined aesthetics for healthcare
- ⚡ **React + Vite** - Fast development with hot module replacement
- 🎭 **Framer Motion** - Smooth, professional animations
- 🎨 **Tailwind CSS** - Custom theme with sage/cream color palette
- 📱 **Responsive** - Mobile-first design
- 🔤 **Typography** - Crimson Pro (serif) + DM Sans (sans-serif)

### Shared Packages

- **@repo/types** - Shared TypeScript interfaces (Patient, Appointment, User)
- **@repo/tsconfig** - Shared TypeScript configurations
- **@repo/config** - Shared ESLint and Tailwind configs

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **Bun** (recommended) or **npm/pnpm/yarn**
- **Docker** (for PostgreSQL)

### Installation

1. **Clone and install dependencies:**

   ```bash
   git clone <repo-url> crm
   cd crm
   
   # Frontend
   cd frontend && bun install
   
   # Backend
   cd ../backend && bun install
   ```

2. **Set up environment variables:**

   ```bash
   # Backend
   cp backend/.env.example backend/.env

   # Frontend
   cp frontend/.env.example frontend/.env
   ```

3. **Start PostgreSQL database:**

   ```bash
   docker-compose up -d
   ```

4. **Run database migrations:**

   ```bash
   cd backend
   bun run db:push
   ```

5. **Start development servers:**

   Run each in a separate terminal:

   ```bash
   # Terminal 1: Frontend
   cd frontend && bun dev
   
   # Terminal 2: Backend
   cd backend && bun dev
   ```

   - **Frontend**: http://localhost:5173
   - **Backend API**: http://localhost:3001
   - **pgAdmin**: http://localhost:5050

## 📦 Available Scripts

### Backend (backend/)

```bash
bun run dev           # Start API dev server
bun run build         # Build API for production
bun run start         # Start production server
bun run db:push       # Push schema to database
bun run db:generate   # Generate migration files
bun run db:migrate    # Apply migrations
bun run db:studio     # Open Drizzle Studio (database GUI)
```

### Frontend (frontend/)

```bash
bun run dev      # Start frontend dev server
bun run build    # Build frontend for production
bun run preview  # Preview production build
```

## 🔑 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user (protected)

### Patients

- `GET /api/patients` - List all patients (paginated, searchable)
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Appointments

- `GET /api/appointments` - List appointments (filterable by patient, doctor, date, status)
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Schedule new appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Medicines

- `GET /api/medicines/categories` - Get medicine categories
- `GET /api/medicines` - List medicines (searchable, filterable)
- `GET /api/medicines/:id` - Get medicine by ID
- `POST /api/medicines` - Create new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine

### Prescriptions

- `GET /api/prescriptions` - List prescriptions (filterable by patient, doctor, date)
- `GET /api/prescriptions/:id` - Get prescription by ID
- `GET /api/prescriptions/patient/:patientId` - Get prescriptions for a patient
- `POST /api/prescriptions` - Create new prescription
- `PUT /api/prescriptions/:id` - Update prescription
- `DELETE /api/prescriptions/:id` - Delete prescription

### Health Check

- `GET /health` - API health status

## 🗄️ Database Schema

### Tables

- **users** - System users (doctors, staff, admin)
- **patients** - Patient records with medical information
- **appointments** - Scheduled appointments
- **departments** - Practice departments/specialties
- **treatments** - Patient treatment records
- **invoices** - Billing and invoices
- **invoice_items** - Invoice line items
- **medicines** - Medicine catalog with categories and forms
- **prescriptions** - Patient prescriptions
- **prescription_medicines** - Junction table for prescription-medicine relationships with dosages
- **communication_logs** - Patient communication history (planned)
- **activity_logs** - System activity audit trail
- **tenants** - Multi-tenancy support
- **tenant_admins** - Tenant administrators
- **features** - Feature flags for tenants

### ORM: Drizzle

This project uses **Drizzle ORM** for type-safe database operations:

- **Schema**: `backend/src/db/schema.ts` - All table definitions
- **Configuration**: `backend/drizzle.config.ts` - Drizzle Kit config
- **Migrations**: Generated via `bun run db:generate` in `backend/`

See `backend/src/db/schema.ts` for the complete schema definition.

## 🎨 Design System

### Color Palette (Minimal & Elegant)

- **Sage**: Natural green tones (#617366 to #f6f7f6)
- **Cream**: Warm backgrounds (#fdfcfb to #f5f0e8)
- **Text**: Sage-900 for primary, Sage-700 for secondary

### Typography

- **Display/Headings**: Crimson Pro (serif, elegant)
- **Body/UI**: DM Sans (sans-serif, clean)

### Design Principles

- Generous whitespace
- Refined simplicity
- Subtle animations
- Professional trust-building aesthetic

## 📁 Project Details

### Technology Stack

**Frontend:**

- React 18
- Vite
- TypeScript
- Tailwind CSS
- Framer Motion

**Backend:**

- Node.js
- Express
- TypeScript
- PostgreSQL
- Drizzle ORM
- JWT Authentication
- Zod validation

**DevOps:**

- Turborepo (monorepo build system)
- pnpm (package manager)
- Docker (PostgreSQL + pgAdmin)
- ESLint + Prettier

### Architecture

**Backend Architecture:**

```
Controllers → Services → Repositories → Database
     ↓           ↓            ↓
  HTTP      Business     Data Access
 Handlers     Logic        Layer
```

**Frontend Architecture:**

```
Pages → Components → Hooks/Utils
```

## 🔒 Security Features

- Helmet.js for HTTP headers
- CORS configuration
- Rate limiting (100 requests/15 min)
- JWT with refresh tokens
- Password hashing (bcrypt)
- Input validation (Zod schemas)
- SQL injection prevention (Drizzle ORM with parameterized queries)
- Role-Based Access Control (RBAC)

## 👥 Role-Based Access Control (RBAC)

The system implements a comprehensive role-based access control system with six distinct user roles, each with specific permissions and access levels.

### User Roles

| Role             | Description           | Access Level                                       |
| ---------------- | --------------------- | -------------------------------------------------- |
| **admin**        | System administrators | Full access to all features and settings           |
| **doctor**       | Medical professionals | Patient records, appointments, treatments, reports |
| **receptionist** | Front desk staff      | Patient registration, appointment scheduling       |
| **billing**      | Billing/finance staff | Invoices, payments, financial reports              |
| **nurse**        | Medical support staff | Patient viewing, appointment viewing               |
| **staff**        | General staff         | Limited access (dashboard, patient viewing)        |

### Permission Matrix

| Feature            | admin | doctor | receptionist | billing | nurse | staff |
| ------------------ | ----- | ------ | ------------ | ------- | ----- | ----- |
| **Patients**       |       |        |              |         |       |       |
| View Patients      | ✓     | ✓      | ✓            | ✓       | ✓     | ✓     |
| Edit Patients      | ✓     | ✓      | ✓            | ✗       | ✗     | ✗     |
| Delete Patients    | ✓     | ✗      | ✗            | ✗       | ✗     | ✗     |
| **Appointments**   |       |        |              |         |       |       |
| View Appointments  | ✓     | ✓      | ✓            | ✗       | ✓     | ✗     |
| Edit Appointments  | ✓     | ✓      | ✓            | ✗       | ✗     | ✗     |
| **Treatments**     |       |        |              |         |       |       |
| View Treatments    | ✓     | ✓      | ✗            | ✓       | ✗     | ✗     |
| Edit Treatments    | ✓     | ✓      | ✗            | ✗       | ✗     | ✗     |
| **Invoices**       |       |        |              |         |       |       |
| View Invoices      | ✓     | ✗      | ✗            | ✓       | ✗     | ✗     |
| Edit Invoices      | ✓     | ✗      | ✗            | ✓       | ✗     | ✗     |
| Record Payments    | ✓     | ✗      | ✗            | ✓       | ✗     | ✗     |
| **Management**     |       |        |              |         |       |       |
| Manage Staff       | ✓     | ✗      | ✗            | ✗       | ✗     | ✗     |
| Manage Departments | ✓     | ✗      | ✗            | ✗       | ✗     | ✗     |
| View Reports       | ✓     | ✓      | ✗            | ✓       | ✗     | ✗     |

### Navigation Access by Role

**Admin:**

- Dashboard, Patients, Appointments, Treatments, Invoices, Staff, Departments, Reports, Settings

**Doctor:**

- Dashboard, Patients, Appointments, Treatments, Reports

**Receptionist:**

- Dashboard, Patients, Appointments

**Billing:**

- Dashboard, Patients, Invoices, Reports

**Nurse:**

- Dashboard, Patients, Appointments

**Staff:**

- Dashboard, Patients

### Technical Implementation

#### Database Schema

```sql
-- Users table with role constraint
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN
    ('admin', 'doctor', 'receptionist', 'billing', 'nurse', 'staff')
  ),
  permissions JSONB DEFAULT '{}',  -- Fine-grained custom permissions
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### API Middleware

```typescript
// Authentication - Verify JWT token
authenticate(req, res, next);

// Authorization - Check user role
authorize("admin", "doctor")(req, res, next);
```

#### Protected Routes

**Admin-Only Endpoints:**

- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

**Authenticated Endpoints** (All Roles):

- `/api/patients/*` - Patient management
- `/api/appointments/*` - Appointment scheduling
- `/api/treatments/*` - Treatment records
- `/api/invoices/*` - Invoice management
- `/api/departments/*` - Department info
- `/api/dashboard/*` - Analytics & stats

**Frontend Permission Hook:**

```typescript
// React hook for permission checks
const { role, canAccessRoute, permissions } = usePermissions();

// Usage
if (permissions.canEditPatients) {
  // Show edit button
}
```

### JWT Token Structure

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "role": "doctor",
  "iat": 1234567890,
  "exp": 1234567890
}
```

Role is embedded in every JWT token and validated on each request.

### Configuration Files

- **Backend Auth**: `backend/src/middleware/auth.middleware.ts` - Authentication & authorization
- **Backend Routes**: `backend/src/routes/*.routes.ts` - Protected route definitions
- **Frontend Permissions**: `frontend/src/lib/config/permissions.ts` - Role permissions matrix
- **Frontend Hook**: `frontend/src/lib/hooks/usePermissions.ts` - Permission utilities
- **Database Migration**: `backend/migrations/` - Role schema

### Creating Users with Roles

```bash
# Example: Register a user (defaults to 'staff' role)
POST /api/auth/register
{
  "email": "doctor@example.com",
  "password": "securePassword123",
  "name": "Dr. Smith"
}

# Admin can create users with specific roles
POST /api/users
Authorization: Bearer <admin-token>
{
  "email": "doctor@example.com",
  "password": "securePassword123",
  "name": "Dr. Smith",
  "role": "doctor"
}
```

## 🧪 Development

### Adding a New Package

Create a new package in `packages/`:

```bash
mkdir packages/my-package
cd packages/my-package
pnpm init
```

Update workspace references in dependent packages.

### Database Migrations

Drizzle ORM provides two approaches to database schema management:

**Push Schema (Recommended for Development):**

```bash
pnpm --filter api db:push
```

Directly pushes your schema changes to the database without generating migration files. Perfect for rapid development.

**Generate & Apply Migrations (Recommended for Production):**

```bash
# Generate migration files from schema
pnpm --filter api db:generate

# Apply migrations to database
pnpm --filter api db:migrate
```

**Inspect Database:**

```bash
# Open Drizzle Studio - a visual database browser
pnpm --filter api db:studio
```

Drizzle Studio will open at http://localhost:4983 with a GUI to browse and edit your database.

## 📝 Environment Variables

### Backend (.env)

```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://crm_user:crm_password@localhost:5432/crm_db
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
CORS_ORIGIN=http://localhost:5173
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

## 🚢 Production Deployment

### VPS Deployment (Recommended)

Deploy to your own VPS with Docker in minutes:

```bash
# On your VPS (Ubuntu/Debian)
git clone git@gitlab.com:Akshaygore2301/crm.git healthcare-crm
cd healthcare-crm
sudo bash setup-vps.sh
```

**📚 Comprehensive Guide:**

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Complete VPS deployment guide with troubleshooting and verification

**What you get:**

- ✅ Complete Docker setup (PostgreSQL, API, Web, Nginx)
- ✅ Automated SSL/TLS ready configuration
- ✅ Database migrations auto-run
- ✅ Firewall & security (fail2ban)
- ✅ Production-optimized builds
- ✅ Auto-generated secure credentials

**Requirements:**

- Ubuntu 20.04/22.04 or Debian 10/11
- Minimum 2GB RAM, 1-2 CPU cores
- Root/sudo access

**Cost:** ~$5-12/month (Hetzner, DigitalOcean, Vultr, etc.)

---

### Alternative Deployments

#### Manual Build for Production

```bash
pnpm build
```

#### Backend Only

1. Set production environment variables
2. Run migrations: `pnpm --filter api db:migrate`
3. Start server: `pnpm --filter api start`

#### Frontend Only

1. Build: `pnpm --filter web build`
2. Deploy `apps/web/dist` to static hosting (Vercel, Netlify, etc.)

## 🤝 Contributing

This is a private project, but contributions are welcome. Please follow the existing code style and architecture patterns.

## 📄 License

MIT License - feel free to use this project as a template for your own healthcare CRM.

## 🙏 Acknowledgments

Built with:

- Turborepo monorepo management
- Inspired by modern healthcare workflow needs
- Designed with private practice physicians in mind

---

**Made with ❤️ for healthcare professionals**
