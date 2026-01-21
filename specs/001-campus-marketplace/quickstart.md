# Quickstart Guide: Campus Marketplace Development

**Feature**: Campus Second-Hand Marketplace
**Branch**: 001-campus-marketplace
**Date**: 2026-01-20
**Audience**: Developers setting up local development environment

## Overview

This guide provides step-by-step instructions for setting up the campus marketplace development environment. Follow these instructions to get the project running locally on your machine.

**Tech Stack**:
- Next.js 15.x (App Router)
- React 19.x
- TypeScript 5.x
- Prisma 6.x
- TailwindCSS 4.x
- PostgreSQL 15+

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 20.x LTS or later ([Download](https://nodejs.org/))
- **pnpm**: Version 8.x or later (recommended) or npm/yarn
  ```bash
  npm install -g pnpm
  ```
- **PostgreSQL**: Version 15 or later
  - **Option 1**: Install locally ([Download](https://www.postgresql.org/download/))
  - **Option 2**: Use Docker (recommended for development)
  - **Option 3**: Use cloud database (Neon, Supabase) for development
- **Git**: For version control

**Verify installations**:
```bash
node --version  # Should be v20.x.x
pnpm --version   # Should be 8.x.x
psql --version   # Should be 15.x or later
git --version    # Should be 2.x.x
```

---

## Project Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd Bistu-Market
git checkout 001-campus-marketplace
```

### 2. Install Dependencies

```bash
# Using pnpm (recommended)
pnpm install

# Or using npm
npm install

# Or using yarn
yarn install
```

This installs:
- Next.js 15.x (App Router)
- React 19.x
- Prisma 6.x
- TypeScript 5.x
- TailwindCSS 4.x
- bcryptjs, jose (auth)
- Vitest, Playwright (testing)

---

## Database Setup

### Option 1: Docker (Recommended)

**Start PostgreSQL container**:
```bash
docker run --name bistu-market-db \
  -e POSTGRES_USER=bistu \
  -e POSTGRES_PASSWORD=bistu123 \
  -e POSTGRES_DB=bistu_market \
  -p 5432:5432 \
  -d postgres:15-alpine
```

**Verify connection**:
```bash
docker exec -it bistu-market-db psql -U bistu -d bistu_market -c "SELECT 1"
```

### Option 2: Local PostgreSQL

**Create database**:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE bistu_market;
CREATE USER bistu WITH PASSWORD 'bistu123';
GRANT ALL PRIVILEGES ON DATABASE bistu_market TO bistu;
\q
```

### Option 3: Cloud Database (Neon/Supabase)

1. Create account at [Neon](https://neon.tech) or [Supabase](https://supabase.com)
2. Create new PostgreSQL database
3. Copy connection string (format: `postgresql://user:password@host:5432/database?sslmode=require`)

---

## Environment Configuration

### 1. Create `.env` File

```bash
# Copy example file
cp .env.example .env

# Or create manually
touch .env
```

### 2. Configure Environment Variables

Edit `.env` file with your configuration:

```bash
# ============================================================================
# Database
# ============================================================================
# PostgreSQL connection string
# Format: postgresql://user:password@host:5432/database
DATABASE_URL="postgresql://bistu:bistu123@localhost:5432/bistu_market"

# ============================================================================
# Authentication
# ============================================================================
# JWT secret (use a strong random string in production)
# Generate with: openssl rand -base64 32
JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"

# ============================================================================
# Admin Seed User
# ============================================================================
# Initial admin user credentials (created on seed)
ADMIN_SEED_STUDENT_NO="ADMIN001"
ADMIN_SEED_PASSWORD="admin123"  # Change this in production!

# ============================================================================
# Image Upload Configuration
# ============================================================================
# Upload provider: local (dev) or r2/oss/cos (prod)
UPLOAD_PROVIDER="local"

# Local upload directory (relative to project root)
UPLOAD_LOCAL_DIR="./public/uploads"

# ============================================================================
# Cloudflare R2 (Production Only)
# ============================================================================
# R2_ACCOUNT_ID=""
# R2_ACCESS_KEY=""
# R2_SECRET_KEY=""
# R2_BUCKET=""
# R2_PUBLIC_URL="https://your-cdn-domain.com"

# ============================================================================
# Application (Optional)
# ============================================================================
# NEXT_PUBLIC_APP_URL="http://localhost:3000"
# NODE_ENV="development"
```

### 3. Generate JWT Secret (Production)

For production, use a strong random JWT secret:

```bash
# macOS/Linux
openssl rand -base64 32

# Windows (PowerShell)
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

---

## Database Initialization

### 1. Generate Prisma Client

```bash
npx prisma generate
```

This generates TypeScript types from the Prisma schema.

### 2. Run Database Migrations

```bash
# Development: Create migration and apply
npx prisma migrate dev --name init

# Production: Apply migrations without creating new ones
npx prisma migrate deploy
```

This creates all tables (`users`, `items`, `item_images`, `admin_actions`).

### 3. Seed Database

```bash
npx prisma db seed
```

This creates the initial admin user:
- Student No: `ADMIN001` (or `ADMIN_SEED_STUDENT_NO` from `.env`)
- Password: `admin123` (or `ADMIN_SEED_PASSWORD` from `.env`)

**⚠️ IMPORTANT**: Change admin password after first login in production!

---

## Start Development Server

### 1. Run Development Server

```bash
# Using pnpm
pnpm dev

# Or using npm
npm run dev

# Or using yarn
yarn dev
```

Server starts at: http://localhost:3000

### 2. Verify Application

Open browser and navigate to:
- **Homepage**: http://localhost:3000 (item feed)
- **Login**: http://localhost:3000/login
- **Register**: http://localhost:3000/register

Login with admin credentials:
- Student No: `ADMIN001`
- Password: `admin123`

---

## Project Structure

After setup, your project structure should look like this:

```
.
├── app/                          # Next.js App Router
│   ├── (public)/                 # Public pages
│   ├── (authed)/                 # Authenticated pages
│   └── api/                      # API routes
├── components/                   # React components
│   └── ui/                       # UI primitives
├── lib/                          # Shared logic
│   ├── auth.ts                   # JWT validation
│   ├── db.ts                     # Prisma client
│   └── validators.ts             # Input validation
├── prisma/                       # Database
│   ├── schema.prisma             # Schema
│   ├── seed.ts                   # Seed script
│   └── migrations/               # Migrations
├── public/                       # Static assets
│   └── uploads/                  # Local image storage
├── tests/                        # Tests
│   ├── unit/                     # Unit tests
│   ├── integration/              # Integration tests
│   └── e2e/                      # E2E tests
├── .env                          # Environment variables
├── next.config.js                # Next.js config
├── tailwind.config.ts            # TailwindCSS config
├── tsconfig.json                 # TypeScript config
└── package.json                  # Dependencies
```

---

## Development Workflow

### Creating Features

1. **Create feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes** to codebase

3. **Test your changes**:
   ```bash
   # Run unit tests
   pnpm test

   # Run E2E tests
   pnpm test:e2e

   # Type check
   pnpm type-check
   ```

4. **Lint and format**:
   ```bash
   # Lint
   pnpm lint

   # Format
   pnpm format
   ```

5. **Commit changes**:
   ```bash
   git add .
   git commit -m "feat: add your feature"
   ```

6. **Push and create PR**:
   ```bash
   git push origin feature/your-feature-name
   ```

### Database Schema Changes

1. **Edit `prisma/schema.prisma`**

2. **Create migration**:
   ```bash
   npx prisma migrate dev --name describe_your_change
   ```

3. **Review generated migration** in `prisma/migrations/`

4. **Update TypeScript types**:
   ```bash
   npx prisma generate
   ```

5. **Commit migration and schema changes**

### Running Tests

```bash
# All unit tests
pnpm test

# Unit tests in watch mode
pnpm test:watch

# Integration tests
pnpm test:integration

# E2E tests (requires running dev server)
pnpm test:e2e

# Test with coverage
pnpm test:coverage
```

---

## Common Tasks

### View Database Data

```bash
# Open Prisma Studio (database GUI)
npx prisma studio
```

Opens at: http://localhost:5555

### Reset Database

**⚠️ WARNING**: This deletes all data!

```bash
# Reset database and reseed
npx prisma migrate reset

# Or manually
npx prisma migrate reset --force
npx prisma db seed
```

### Create Admin User

```bash
# Run seed script (creates admin if not exists)
npx prisma db seed

# Or manually via psql
psql -U bistu -d bistu_market
INSERT INTO users (id, student_no, password_hash, nickname, role, created_at)
VALUES (
  gen_random_uuid(),
  'ADMIN002',
  '$2a$10$...', -- bcrypt hash of password
  'Admin User',
  'ADMIN',
  NOW()
);
```

### Upload Images (Local Development)

Images are stored in `public/uploads/` directory.

**Upload via API**:
```bash
curl -X POST http://localhost:3000/api/upload \
  -H "Cookie: token=<your-jwt-token>" \
  -F "file=@/path/to/image.jpg"
```

Returns: `{ "url": "http://localhost:3000/uploads/uuid.jpg" }`

---

## Troubleshooting

### Database Connection Errors

**Error**: `Connection refused at localhost:5432`

**Solutions**:
- Verify PostgreSQL is running: `docker ps` or `psql -U postgres`
- Check `DATABASE_URL` in `.env` file
- Verify database exists: `psql -U bistu -d bistu_market -c "SELECT 1"`

### Migration Errors

**Error**: `Migration failed: Relation already exists`

**Solutions**:
- Reset database: `npx prisma migrate reset`
- Or manually drop tables: `npx prisma migrate reset --force`

### JWT Authentication Errors

**Error**: `Invalid JWT token`

**Solutions**:
- Verify `JWT_SECRET` is set in `.env`
- Clear cookies in browser
- Login again to get fresh token

### Image Upload Errors

**Error**: `File type not supported` or `File too large`

**Solutions**:
- Verify file is jpg, jpeg, png, or webp
- Ensure file size < 5MB
- Check `UPLOAD_PROVIDER` in `.env`

### Port Already in Use

**Error**: `Port 3000 is already in use`

**Solutions**:
```bash
# Find process using port 3000
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
PORT=3001 pnpm dev
```

---

## Production Deployment

### Vercel (Recommended)

1. **Push code to GitHub**

2. **Connect Vercel to GitHub repository**

3. **Configure environment variables** in Vercel dashboard:
   ```
   DATABASE_URL=<production-database-url>
   JWT_SECRET=<strong-random-secret>
   ADMIN_SEED_STUDENT_NO=ADMIN001
   ADMIN_SEED_PASSWORD=<strong-password>
   UPLOAD_PROVIDER=r2
   R2_ACCOUNT_ID=<your-account-id>
   R2_ACCESS_KEY=<your-access-key>
   R2_SECRET_KEY=<your-secret-key>
   R2_BUCKET=<your-bucket-name>
   R2_PUBLIC_URL=https://your-cdn-domain.com
   ```

4. **Deploy**:
   - Vercel auto-deploys on push to `main` branch
   - Or manual deploy via Vercel dashboard

5. **Run migrations** (add to build script or run via Vercel CLI):
   ```bash
   vercel env pull .env.production
   npx prisma migrate deploy
   ```

6. **Seed admin user**:
   ```bash
   npx prisma db seed
   ```

### Environment-Specific Notes

**Development**:
- Use `UPLOAD_PROVIDER=local`
- Images stored in `public/uploads/`
- CORS not needed (same origin)

**Production**:
- Use `UPLOAD_PROVIDER=r2` (or `oss`/`cos`)
- Images stored in Cloudflare R2 (or Alibaba OSS/Tencent COS)
- Set `NODE_ENV=production`
- Use HTTPS (SSL certificate)

---

## Additional Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **TailwindCSS Docs**: https://tailwindcss.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs
- **Project Spec**: `specs/001-campus-marketplace/spec.md`
- **Implementation Plan**: `specs/001-campus-marketplace/plan.md`
- **Data Model**: `specs/001-campus-marketplace/data-model.md`
- **API Contracts**: `specs/001-campus-marketplace/contracts/`

---

## Getting Help

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review error messages carefully
3. Check database logs: `docker logs bistu-market-db`
4. Check application logs in terminal
5. Refer to official documentation (links above)
6. Contact team members or create issue in repository

---

**Status**: ✅ Complete - Development environment setup documented. Updated for Next.js 15, React 19, TailwindCSS 4.x, and Vitest.
