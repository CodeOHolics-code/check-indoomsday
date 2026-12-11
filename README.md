# DOOMSDAY // Entry Control

QR check-in and gate operations for the Doomsday protraining event.

## What is included

- Team sign-in with participant email + shared password.
- A live participant pass with QR code, team name, team check-in count, and venue.
- Admin sign-in with admin email + password.
- Admin dashboard, registrations, teams, and QR scanner.
- Volunteer sign-in with a gate passcode and the same scanner flow.
- Atomic, idempotent check-in records with audit history.
- Doomsday visual theme, responsive layouts, QR scanning, and reduced-motion support.

The event surface is intentionally limited to identity, team presence, venue, and gate verification.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Add the new Supabase project URL, publishable key, service-role key, and direct Postgres connection values.
3. Add bcrypt hashes for the admin password and shared participant password plus 32+ byte session/QR secrets.
4. Install dependencies with `npm install`.
5. Apply the additive migration with `npm run db:migrate`.
6. Run `npm run dev` and open `http://localhost:3000`.

The Doomsday migration creates only teams, participants, QR check-in events, admins, and audit logs. It uses `create if not exists` / additive statements and does not delete or rewrite existing database data.

## Login roles

- Team: registered participant email + shared participant password.
- Admin: `ADMIN_EMAIL` + the password represented by `ADMIN_PASSWORD_HASH`.
- Volunteer: the gate passcode configured in the login route (`volunteer`, `doomsday`, `doomsdayvol`, or `gatekeeper`).

## Supabase safety

The browser never receives the service-role key. All database reads and writes happen through server routes/actions. Do not commit `.env.local`, database passwords, service-role keys, or real participant spreadsheets.
