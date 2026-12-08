## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.


### Dependencies For The Project

Run the following commands to install the required dependencies and initialize the database:

### 1. Install Production Dependencies
```bash
npm i @prisma/client zod jose bcryptjs katex @monaco-editor/react
```
This installs the core libraries needed when the app is running in production:
* **`@prisma/client`**: A type-safe database client used to query and write data to your database.
* **`zod`**: A TypeScript-first schema validation library used to validate incoming user inputs, forms, and API requests.
* **`jose`**: A modern library for creating, signing, and verifying JSON Web Tokens (JWT) for user authentication and sessions.
* **`bcryptjs`**: A password-hashing library used to securely encrypt user passwords before storing them in the database.
* **`katex`**: A fast math typesetting library used to render LaTeX mathematical equations on the frontend.
* **`@monaco-editor/react`**: A React wrapper for the Monaco Editor (the engine behind VS Code), embedding a full-featured code editor in the browser.

---

### 2. Install Development Dependencies
```bash
npm i -D prisma @types/bcryptjs tsx
```
This installs tools needed only during local development and building (`-D` saves them under `devDependencies`):
* **`prisma`**: The Prisma CLI tool used to manage database schemas, contracts, and migrations.
* **`@types/bcryptjs`**: TypeScript type definitions for `bcryptjs` to provide autocomplete and type-checking.
* **`tsx`**: A fast execution tool used to run TypeScript files directly in Node.js (commonly used for database seeding scripts).

---

### 3. Initialize Prisma ORM with PostgreSQL
```bash
npx prisma orm init --target postgres
```
This initializes **Prisma ORM (v8)** configured for **PostgreSQL**. Unlike older versions, it automatically installs the Postgres runtime driver packages (`@prisma/orm-postgres`, `pg`, and `dotenv`) and scaffolds the following files:
* **`prisma/schema.prisma` (or `.ts`)**: Your database contract/schema file where you define your tables (models) and relationships.
* **`prisma/db.ts`**: A pre-configured database client instance ready to import and run queries in your app.
* **`prisma.config.ts`**: The Prisma configuration file that loads your environment variables.
* **`.env.example` (and `.env`)**: Environment variable files containing a placeholder `DATABASE_URL` connection string where you will paste your PostgreSQL credentials.


## Database Workflow (Prisma ORM 8 + PostgreSQL)

This project uses **Prisma ORM 8** with a contract-first migration workflow. Follow these steps whenever you initialize the database or modify the schema (`src/prisma/contract.prisma`).

### Prerequisites

* **Node.js** 22.18+ (24.11+ recommended)
* **PostgreSQL** database with a **direct (unpooled)** connection string configured in `.env`:
  ```env
  DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=verify-full"
  ```

---

### Schema & Migration Steps

Whenever you update `prisma/schema.prisma`, run the following commands in order:

1. **Emit the Contract**
   Compiles `schema.prisma` into `schema.json` and generates TypeScript types (`schema.d.ts`).
   ```bash
   npx prisma contract emit
   ```

2. **Plan the Migration**
   Diffs the updated contract against your database state and generates a migration plan. Replace `init` with a descriptive name for subsequent changes (e.g., `add_users_table`).
   ```bash
   npx prisma migration plan --name init
   ```

3. **Apply the Migration**
   Executes the planned migration against your PostgreSQL database.
   ```bash
   npx prisma db migrate --yes
   ```

