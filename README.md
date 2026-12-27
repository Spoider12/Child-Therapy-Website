# Active Learning Child Development Centre website

React/Vite frontend and Express/MongoDB backend for public clinic information, appointment and contact requests, and an authenticated admin dashboard.

## Run locally
Use Node 22.12 or newer.

1. Copy `server/.env.example` to `server/.env` and set MongoDB and JWT values. Seed an admin using `npm run seed:admin` only after configuring a strong password.
2. In `server`, run `npm ci` then `npm run dev`.
3. Copy `client/.env.example` to `client/.env`. In `client`, run `npm ci` then `npm run dev`.
4. Run backend tests with `npm test` in `server`. Run the frontend production build with `npm run build` in `client`.

## Production
See [production launch and handover checklist](docs/PRODUCTION-LAUNCH.md). Keep indexing, gallery and testimonial publishing disabled until the client approves the release. Never commit secrets or patient records.
