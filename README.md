# Sports Management frontend

Next.js and Tailwind CSS frontend for a multi-business sports-booking platform.

## Local development
1. Run the Express/MongoDB Sports backend and allow the exact frontend origin `http://127.0.0.1:3000`.
2. Copy `.env.example` to `.env.local` if you need a different API base (include `/api`).
3. Run `npm ci`, then `npm run dev`.

Guest booking lives at `/book/{business-slug}`; guests can reserve and use the booking reference and phone to track status. Business owners and the platform Super Admin sign in at `/admin`. Owner payments are record-keeping only. There is no checkout, bank integration or online transfer by the application.

Run `npm run build` for a production build. Use a synthetic database for browser write tests.
