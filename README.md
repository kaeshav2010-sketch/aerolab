# AeroLab

Interactive aerospace-mechanics learning studio for students.

## Run locally

Start the API first:

```powershell
cd server
npm install
npm run dev
```

Then start the frontend:

```powershell
npm install
npm run dev
```

Frontend: `http://localhost:5173` · API: `http://localhost:8787`

## Email OTP setup

Real OTP delivery is enabled with the Resend API. Copy `server/.env.example` to `server/.env` and fill in:

```env
RESEND_API_KEY=your-resend-key
RESEND_FROM_EMAIL="AeroLab <no-reply@your-verified-domain.com>"
```

SMTP can also be used as a fallback by setting `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS`. Without either provider, AeroLab runs in demo mode and prints each OTP to the API console. Every OTP is generated cryptographically and is unique among active codes, so different users do not receive the same code.

## AI engine

OpenRouter is the recommended free-friendly option. Set these values in `server/.env`:

```env
OPENROUTER_API_KEY=your-openrouter-key
OPENROUTER_MODEL=openrouter/free
```

`openrouter/free` routes to an available free model. You can also pin a specific free model id. OpenAI-compatible providers still work through `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL`. Without any key, the built-in deterministic AeroLab engine provides the same endpoints.

## Creator-only usage visibility

Set `CREATOR_EMAIL` and `CREATOR_PASSWORD` in `server/.env`. Sign in with “Creator sign in” on the login page to open `/admin`, where verified user usage is listed. Regular users cannot access the admin page or `/api/admin/*` routes.

## Features

- Email OTP login with resend and secure token sessions
- Discover: 48 aircraft grouped into 10 aerospace categories, with AI-assisted search by name, feature, engine, or detail
- Experience: rotatable 3D aircraft, clickable engine/airframe parts, engine-specific airflow animation, 2D flow view, and side-by-side part comparison mode
- Calculations sidebar: formula, derivation, YouTube derivation video, final answer, and explanation
- Help desk and About pages wired to the AI engine
- Creator-only usage dashboard and generated-description history

## Scripts

```powershell
npm run dev      # frontend dev server
npm run build    # typecheck + production build
npm run lint     # oxlint
```

Backend scripts:

```powershell
cd server
npm run dev      # API with watch
npm start        # API production entry
```
