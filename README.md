# Sports Management System — Frontend V2

Next.js App Router, JavaScript, Tailwind CSS. This client consumes the separately running Express/MongoDB API.

## Run locally
1. `npm ci`
2. Copy `.env.example` to `.env.local` (the default API URL is http://localhost:5100/api/v1).
3. `npm run dev`, then open http://localhost:3000.
4. Ensure the backend APP_ORIGIN allows http://localhost:3000.

`npm run lint`, `npm test`, and `npm run build` verify the app. The browser uses credentials: include; never store authentication tokens in localStorage. Currency is integer PKR and scheduling is Asia/Karachi. API-only data, no sample catalog or simulated success.

Phase 1 includes layout, shared design tokens, states, API error contract, formatters, validators and a foundation landing page. The next phases add public pages, booking and tracking, contact, protected admin pages, management, finance, then reporting.
