# TaskFlow

TaskFlow is a full-stack personal task management MVP built with ASP.NET Core Web API, PostgreSQL, and Next.js App Router. It is designed as a lightweight personal planner with strong filtering, a clean dashboard, category management, and practical CRUD flows.

## Stack

- Backend: ASP.NET Core Web API, EF Core, PostgreSQL, FluentValidation, Swagger
- Frontend: Next.js App Router, TypeScript, Tailwind CSS, React Hook Form, Zod, Sonner

## Project Structure

```text
backend/
  src/
    TaskFlow.Domain/
    TaskFlow.Application/
    TaskFlow.Infrastructure/
    TaskFlow.WebApi/
frontend/
  app/
  components/
  lib/
  types/
```

## Features

- Dashboard with counters for total, completed, pending, in-progress, overdue, today, week, and month
- Task CRUD with quick actions for complete, reopen, and status change
- Powerful task filtering by search, status, priority, category, timeframe, overdue, and completion state
- Category CRUD with safe delete protection when tasks still exist
- Seeded default categories and sample tasks on first run
- Responsive layout with sidebar navigation, loading states, empty states, confirmation dialogs, and toast notifications

## Backend Setup

1. Make sure PostgreSQL is running locally.
2. Update the connection string in [appsettings.Development.json](backend/src/TaskFlow.WebApi/appsettings.Development.json) or copy [appsettings.Development.example.json](backend/src/TaskFlow.WebApi/appsettings.Development.example.json).
3. Restore packages:

```bash
dotnet restore TaskFlow.slnx
```

4. Run the API:

```bash
dotnet run --project backend/src/TaskFlow.WebApi
```

5. Open Swagger at `http://localhost:5000/swagger` or the port shown in the console.

## Database Notes

- The application currently seeds default categories and sample tasks from EF Core model seed data.
- The initial EF Core migration is already included in [Data/Migrations](backend/src/TaskFlow.Infrastructure/Data/Migrations).
- On startup, the API applies migrations automatically with `Database.MigrateAsync()`.
- To update the local database manually, run:

```bash
dotnet ef database update --project backend/src/TaskFlow.Infrastructure --startup-project backend/src/TaskFlow.WebApi
```

## Frontend Setup

1. Copy the env example:

```bash
cp frontend/.env.example frontend/.env.local
```

On Windows PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

2. Install dependencies:

```bash
cd frontend
npm install
```

3. Start the Next.js app:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Run Both Apps

Use two terminals:

```bash
dotnet run --project backend/src/TaskFlow.WebApi
```

```bash
cd frontend
npm run dev
```

## API Endpoints

### Tasks

- `GET /api/tasks`
- `GET /api/tasks/{id}`
- `POST /api/tasks`
- `PUT /api/tasks/{id}`
- `PATCH /api/tasks/{id}/status`
- `PATCH /api/tasks/{id}/complete`
- `DELETE /api/tasks/{id}`

### Categories

- `GET /api/categories`
- `GET /api/categories/{id}`
- `POST /api/categories`
- `PUT /api/categories/{id}`
- `DELETE /api/categories/{id}`

### Dashboard

- `GET /api/dashboard/summary`

## Filtering

The task list supports combining these filters together:

- `searchTerm`
- `status`
- `priority`
- `categoryId`
- `timeFrame` with `Today`, `Week`, `Month`
- `isOverdue`
- `isCompleted`
- `sortBy`
- `sortDirection`
- `pageNumber`
- `pageSize`

## Practical Notes

- Backend controllers go through services only and do not access `DbContext` directly.
- Repositories use `IQueryable` filtering and sorting server-side.
- The frontend stores filters in the URL query string for shareable state and easier navigation.
- The current MVP assumes a single personal user and does not include authentication.
