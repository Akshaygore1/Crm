# Healthcare CRM API

Production-ready REST API for healthcare practice management built with Express, TypeScript, and PostgreSQL.

## Features

- 🔐 **JWT Authentication** - Secure user authentication with refresh tokens
- 👥 **Patient Management** - Complete CRUD operations for patient records
- 📅 **Appointment Scheduling** - Schedule and manage patient appointments
- 🛡️ **Security** - Helmet, CORS, rate limiting, input validation
- 📊 **Database** - PostgreSQL with connection pooling
- 🏗️ **Architecture** - Layered architecture (Controllers → Services → Repositories)
- ✅ **Type Safety** - Full TypeScript support with shared types
- 📝 **Validation** - Request validation with Zod

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 8
- PostgreSQL 16 (via Docker)

### Installation

1. Install dependencies:
\`\`\`bash
pnpm install
\`\`\`

2. Copy environment file:
\`\`\`bash
cp .env.example .env
\`\`\`

3. Start PostgreSQL with Docker:
\`\`\`bash
docker-compose up -d
\`\`\`

4. Run database migrations:
\`\`\`bash
pnpm migrate:up
\`\`\`

5. Start development server:
\`\`\`bash
pnpm dev
\`\`\`

The API will be available at `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user (protected)

### Patients
- `GET /api/patients` - List all patients (paginated, searchable)
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Appointments
- `GET /api/appointments` - List appointments (filterable)
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Schedule appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

## Project Structure

\`\`\`
src/
├── config/          # Configuration files
├── controllers/     # HTTP request handlers
├── services/        # Business logic
├── repositories/    # Data access layer
├── middleware/      # Express middleware
├── routes/          # Route definitions
├── utils/           # Helper functions
├── di-container.ts  # Dependency injection
└── index.ts         # Application entry point
\`\`\`

## Database Migrations

Create a new migration:
\`\`\`bash
pnpm migrate:create migration-name
\`\`\`

Run migrations:
\`\`\`bash
pnpm migrate:up
\`\`\`

Rollback migration:
\`\`\`bash
pnpm migrate:down
\`\`\`

## Environment Variables

See `.env.example` for all available environment variables.

## Development

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm type-check` - Run TypeScript compiler

## License

MIT
