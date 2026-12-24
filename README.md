# Lifeline — Blood Donation Platform

Lifeline is a Next.js client for a community blood-donation platform. It uses
the separate Express API in `blood_donation_server`; it does not contain a
local or mock data store.

## Stack

- Next.js App Router, React, Tailwind CSS
- TypeScript with strict type checking for application source
- Better Auth client for account sessions
- Axios for API requests
- React Hook Form and Zod for form validation

## Local development

Use Node.js 20.9 or later and npm. Start MongoDB and configure the backend
first; the API must be available before authentication or data-backed pages
can load.

```powershell
Set-Location ..\blood_donation_server
npm ci
npm run dev
```

In another terminal:

```powershell
Set-Location ..\blood_donation_client
npm ci
npm run dev
```

The client runs at `http://localhost:3000` by default.

## Client configuration

Copy `.env.example` to `.env.local` for local work:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000/api/auth
```

These are public endpoint URLs, not credentials. For production, set both
values to the owner-controlled HTTPS API origin and Better Auth endpoint.
No production domain is assumed here. Never put backend secrets in
`NEXT_PUBLIC_` variables.

## Available client flows

- Responsive navigation with sign-in, sign-up, donor search, profile, and
  dashboard links.
- Better Auth sign-up/sign-in with role-aware dashboard navigation and
  same-origin callback URL validation.
- Profile editing and protected profile-image upload.
- Donor search visibility is opt-in. Public results include only a donor's
  name, blood group, district, and upazila; contact details stay private.
- Donation-request lists, details, owner controls, and volunteer/admin status
  controls backed by the API. Volunteers see only requests assigned to them;
  admins can assign active requests to unblocked volunteer accounts.
- Donor search, admin user management, dashboard data, and server-routed
  Lifeline Guide requests. The guide answers from a source-linked curated
  FAQ, or with live AI (OpenAI primary, Gemini fallback) after the 18+ age
  check and explicit consent; the widget labels which mode answered. Chat
  text goes to the configured AI provider only in live mode. Do not enter
  personal or medical details; the guide cannot assess individual eligibility
  or replace qualified medical advice.

Server-side authorization remains authoritative; client role checks are only
for presentation. Provider availability and live database mutations must be
verified against the deployment's own services.

Bangladesh district/upazila fields stay free text but offer suggestions from
the API's verified reference dataset (`GET /api/locations`, 64 districts and
497 upazilas); city areas that are not upazilas can still be typed manually.
Payment initiation uses SSLCommerz Sandbox only. It remains disabled until the
backend has Sandbox credentials and a publicly reachable HTTPS callback origin.
Payment status is recorded only after server-side provider validation.

## Quality checks

```powershell
npm run typecheck
npm test
npm run lint
npm run build
```
