# CivicTrack

CivicTrack is a full-stack MERN civic issue reporting and management platform for citizens and administrators.

## Problem statement
Residents need a clear, transparent way to report infrastructure problems and track their resolution. Administrators need a secure workspace to prioritize, inspect, update, and resolve reports.

## Features
- Citizen registration and login
- JWT authentication and role-based authorization
- Complaint submission, editing, deletion, search, filters, and status tracking
- Status timeline and category/location details
- Admin dashboard, complaint management, user list, and statistics
- Responsive blue-and-white interface
- Password hashing, validation, rate limiting, centralized errors, and protected APIs

## Technology stack
React, Vite, JavaScript, React Router, Axios, Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs.

## Architecture
Monolithic MERN application with MVC backend:

```text
civictrack/
  backend/
    config/ models/ controllers/ routes/ middleware/ utils/ tests/
  frontend/
    src/components/ src/pages/ src/layouts/ src/services/ src/context/ src/routes/
  docs/
  screenshots/
```

## Database models
- `User`: name, email, password, role, timestamps
- `Complaint`: title, description, category, location, status, reportedBy, timestamps
- `ComplaintHistory`: complaintId, previousStatus, newStatus, updatedBy, remarks, timestamp

## API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/complaints` | Citizen |
| GET | `/api/complaints` | Citizen/Admin |
| GET | `/api/complaints/:id` | Owner/Admin |
| PUT | `/api/complaints/:id` | Owner/Admin, Reported status |
| DELETE | `/api/complaints/:id` | Owner/Admin, Reported status |
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/admin/complaints` | Admin |
| PATCH | `/api/admin/complaints/:id/status` | Admin |
| GET | `/api/admin/users` | Admin |

## Setup
### Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas

### Backend
```bash
cd civictrack/backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Set `MONGODB_URI` and `JWT_SECRET` in `.env`.

Set the initial admin values in backend `.env`. Do not commit that file or reuse example credentials in production.

### Frontend
```bash
cd civictrack/frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Testing
```bash
cd civictrack/backend
npm test
cd ../frontend
npm run lint
npm run build
```

Use Postman for full CRUD and role authorization flows.

## Screenshots
Place verified application screenshots in `screenshots/`.

## Code0 development experience
See [`docs/code0-development-log.md`](docs/code0-development-log.md). The log records actual workspace activities and separately identifies that direct Code0 extension invocation was not available in this Copilot SDK session; no Code0 assistance is claimed if not invoked.

## Known limitations
- No image upload in the initial delivery
- No geocoding or live maps
- No email/SMS notifications
- MongoDB must be available for database-backed workflows

## Future enhancements
- Citizen complaint photos
- Map-based location picker
- Notification subscriptions
- Exportable reports
- Automated admin assignment
