# CivicTrack Testing Guide

## Automated tests
```bash
cd civictrack/backend
npm test
```

Current tests verify API health, authentication requirement, admin authentication requirement, and JSON 404 responses.

## Frontend checks
```bash
cd civictrack/frontend
npm run lint
npm run build
```

## Required manual/Postman scenarios
1. Register citizen.
2. Attempt duplicate email registration.
3. Login with valid credentials.
4. Reject invalid credentials.
5. Call protected endpoints without a token.
6. Try citizen access to `/api/admin/dashboard`.
7. Create, retrieve, edit, and delete a complaint as its owner.
8. Confirm another citizen cannot access the owner's complaint.
9. Seed/login as admin.
10. Search/filter complaints and update status.
11. View registered users and dashboard statistics.
12. Confirm MongoDB persistence after restarting the backend.
