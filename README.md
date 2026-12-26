# EskwelaHub

Registrar and enrollment system portfolio demo by Jayrich. All records in the current interface are fabricated sample data; do not enter real student information.

## Stack

- React + TypeScript + Vite
- Supabase Postgres schema scaffold (connection and role-aware policies are not configured yet)
- Vercel planned for the public demo

## Run locally

```sh
npm install
npm run dev
```

## Project setup

- `src/types.ts` contains the starting domain types.
- `src/data/demoData.ts` contains fabricated sample records used by the role workspaces.
- `supabase/migrations/202612260001_initial_schema.sql` defines the initial Postgres schema. Row-level security is enabled and denies client access until role-aware policies are added in the auth phase.
- `.env.example` lists the client-side Supabase values needed when a Supabase project is connected. Never commit service-role keys or real student information.

## Demo workspaces

Open `/?login=1` and choose Registrar, Teacher, or Student. Each workspace has a Log out link that returns to the account picker. The student role can submit and track a sample enrollment application; the registrar can review it. Registrar student records can be added and edited with basic validation. Teachers can review assigned sections and enter quarterly grades.

Enrollment decisions and student records are stored in the current browser's local storage for demo continuity. They are not synced between different browsers or devices. Grade edits last for the current teacher demo session. Authentication and shared database persistence still need a configured Supabase project.

## Planned roles

- **Admin / Registrar:** student records, enrollment review, sections, subjects, documents, and reports.
- **Teacher:** assigned classes, student lists, and grades.
- **Student:** enrollment application, status, schedule, grades, and document requests.

The app is a portfolio demo and does not authenticate users. The role picker is for previewing sample workspaces only.
