# EcoSphere API Endpoints

All endpoints use the prefix `/api/v1`.
All endpoints except `/auth/*` require a valid JWT Bearer token in the `Authorization` header.

## Authentication (Public)
- `POST /auth/login` - Login with email/password. Returns JWT and user object.
- `GET  /auth/me` - Get the currently authenticated user's profile.

## ESG Command Center (Dashboard)
- `GET /dashboard/summary` - Get aggregated ESG score (E: 40%, S: 30%, G: 30%), total carbon emissions vs target, and open compliance issues count.
- `GET /dashboard/department-ranking` - Get ranked list of departments based on carbon reduction and challenge participation.
- `GET /dashboard/recent-activities` - Get a feed of recent carbon transactions, completed challenges, and compliance updates.

## Carbon Tracker (Environmental)
- `GET    /carbon/transactions` - List carbon transactions with filters (department, category, date).
- `POST   /carbon/transactions` - Create a new carbon transaction (electricity, fuel, etc.). Calculates CO2e automatically.
- `GET    /carbon/factors` - List active emission factors to be used in dropdowns.
- `GET    /carbon/goals` - List sustainability goals.

## Green Challenges (Social)
- `GET    /challenges` - List all active green challenges.
- `POST   /challenges/:id/join` - Join a specific challenge.
- `POST   /challenges/:id/progress` - Submit proof/progress for a challenge.
- `GET    /leaderboard` - Get the XP and badge leaderboard.
- `GET    /badges` - Get all available badges and user's unlocked badges.

## Governance Hub (Governance)
- `GET    /governance/policies` - List active corporate policies.
- `POST   /governance/policies/:id/acknowledge` - Acknowledge a policy as read and understood.
- `GET    /governance/compliance` - List compliance issues (flagging overdue items).
- `POST   /governance/compliance` - Report a new compliance issue.
- `PUT    /governance/compliance/:id` - Update the status of a compliance issue.

## User & Department Admin (Admin / ESG Manager Only)
- `GET    /admin/users` - List all users.
- `POST   /admin/users` - Create a new user (with RBAC enforcement).
- `GET    /admin/departments` - List all departments.

## Reports
- `GET    /reports/export` - Generate and download a dynamic CSV report containing ESG summary data based on date range.
