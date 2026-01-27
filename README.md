# Academic Administration System (DEP-26)

A comprehensive, role-based academic management platform built with modern web technologies. This system streamlines complex university workflows including course offering, student enrollment, grading, and advising.

##  Technology Stack

### Core Framework
- **Frontend & Backend**: [Next.js 16.1](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Runtime**: Node.js

### User Interface
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Components**: [ShadCN UI](https://ui.shadcn.com/) (Radix UI Primitives)
- **Icons**: Lucide React
- **Data Visualization**: Recharts

### Data Layer
- **Database**: PostgreSQL 16+
- **Driver**: `node-postgres` (`pg`)
- **Connection Pooling**: Customized singleton pool pattern (`lib/db.ts`)

### Authentication & Security
- **Auth Strategy**: Custom Stateless JWT (JSON Web Tokens)
- **Libraries**: 
  - `jose` (Edge-compatible encryption)
  - `bcryptjs` (Password hashing)
- **Security**: HTTP-Only Secure Cookies, Role-Based Access Control (RBAC) middleware.

---

##  Key Features by Role

### Student
- **Course Discovery**: Advanced search and filtering (Department, Credits, Slots).
- **Enrollment**: Real-time enrollment requests and status tracking.
- **Academic Dashboard**: View grades, schedule, and academic history.

###  Faculty (Instructor)
- **Course Management**: Create and configure course offerings (L-T-P structure, eligibility).
- **Enrollment Control**: Bulk approval/rejection of student requests.
- **Grading System**: CSV-based bulk grade upload with validation.
- **My Work**: comprehensive dashboard for pending actions.

###  Faculty Advisor
- **Student Oversight**: Review and approve advisee enrollment requests.
- **Academic Monitoring**: Access student profiles, transcripts, and backlogs.

### Administrator
- **System Configuration**: Manage academic calendar and semester settings.
- **User Management**: Role assignment and department configuration.

---

## Installation & Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 16+
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd DEP-26
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
# Database Connection
DATABASE_URL="postgresql://user:password@localhost:5432/dep26_db"

# Authentication Secrets
JWT_SECRET="your-super-secret-key-min-32-chars"
```

### 3. Database Setup
The database schema and initial data are located in the `database/` folder.
Run the SQL scripts in the following order to set up your local PostgreSQL instance:
1. `database/schema/*.sql` (Create tables)
2. `database/functions/*.sql` (Stored procedures/triggers)
3. `database/inserts/*.sql` (Seed data)

### 4. Install Dependencies
```bash
npm install
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

##  Project Structure

```
c:\dev\DEP-26
├── backend/                  # Python utility scripts (Calendar/Timetable logic)
├── database/                 # SQL Schema, Functions, and Seed Data
│   ├── schema/               # Table definitions
│   └── changes/              # Migration scripts
├── lib/                      # Shared core libraries
│   ├── db.ts                 # Database connection pool (Singleton)
│   └── utils.ts              # Helper functions
├── public/                   # Static assets
├── src/
│   └── app/                  # Next.js App Router
│       ├── api/              # API Routes (Backend logic)
│       │   ├── auth/         # Login/Logout/OTP endpoints
│       │   └── ...           # Entity-specific APIs
│       ├── components/       # React Components
│       │   └── ui/           # ShadCN UI primitive components
│       ├── (pages)/          # Route groups for roles (student, instructor, etc.)
│       └── layout.tsx        # Root layout
├── .env                      # Environment variables
├── middleware.ts             # Auth & RBAC Middleware
└── package.json              # Dependencies and scripts
```

---

##  Authentication & RBAC

The system uses a custom middleware-based authentication flow:
1. **Login**: User enters credentials → `api/auth/login` verifies against DB → Returns JWT in HTTP-Only Cookie.
2. **Middleware**: `middleware.ts` intercepts requests → Verifies JWT → Decodes user Role.
3. **Access Control**:
   - `/student/*` blocked for non-students.
   - `/instructor/*` blocked for non-faculty.
   - `/admin/*` blocked for non-admins.

---

## Development Workflow

- **Linting**: `npm run lint` (ESLint)
- **Type Checking**: TypeScript is enforced strictly.
- **Tech Constraints**:
    - Use `lucide-react` for icons.
    - Use `src/app/components/ui` for all base UI elements.
    - Ensure all API routes handle errors gracefully and return JSON.

---
