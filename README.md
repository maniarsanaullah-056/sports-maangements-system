# Sports Management System – Frontend V2

Next.js App Router, JavaScript, Tailwind CSS, React Hook Form, Zod and Recharts. The app consumes the separate Express/MongoDB API.

## Run locally

1. Backend: start the configured backend with `npm run dev` (default port 5100).
2. Frontend: `npm ci`. Copy `.env.example` to `.env.local` if necessary. Default API URL: `http://localhost:5100/api/v1`.
3. Run `npm run dev` and open http://localhost:3000.
4. Ensure backend APP_ORIGIN permits http://localhost:3000.

## Customer and admin

- Customer site: home, about, services, venue listing/gallery, booking wizard, booking-code tracking, contact and moderated feedback.
- Admin login: http://localhost:3000/admin/login (no public signup; credentials are provisioned on backend).
- Admin: dashboard, bookings with final-state locks, manual booking, calendar and maintenance blocks, catalog and uploads, inbox/feedback, settings, invoices, payments/refunds, expenses, customer history and analytics/CSV reports.

All pricing and balances are server-owned; tax is informational in profit reports and never deducted a second time. All dates use Asia/Karachi, amounts are whole PKR, and late-night slots display next-day times. Credentials use an HttpOnly cookie. No dummy runtime data or tokens in localStorage. Search/filter requests are triggered explicitly, not by typing, scrolling or hover.

## Quality checks

`npm run lint`, `npm test`, `npm run build`. The app is built from eight separately reviewable phases.
