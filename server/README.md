# Phoenix Headdress server

Express 5 API with Prisma 7 (Postgres), better-auth and nodemailer, deployed to Vercel (`vercel.json`). Everything is under `/api`.

- `POST /api/contact/create-new-contact-form`: the site's contact form. Required: `firstName`, `lastName`, `email`, `message`. Optional: `phoneNumber`, `location`, `businessName`. Saves the form and emails `CONTACT_ADMIN_RECIEVER_EMAIL` (subject `New Contact Form Recieved`, from the `CONTACT_ADMIN_EMAIL` mailbox) after the response.
- `GET /api/contact/get-all-contact-forms`, `DELETE /api/contact/delete-contact-form/:contactFormId`, `DELETE /api/contact/delete-all-contact-forms`: ADMIN or DEVELOPER only.
- `/api/auth/*`: better-auth (email and password sign-in). Sign-up is closed unless `ALLOW_SIGNUP=true` (only the seed and `admin:local` set it, in their own process).
- `GET /api/users/user/get-logged-in-user`: the signed-in user and role.
- `GET /health`, `GET /`.

## Commands

```
npm run dev         # nodemon on :4000
npm test            # vitest (no database needed; needs EMAIL_HOST, EMAIL_PORT, CONTACT_ADMIN_EMAIL, CONTACT_ADMIN_PASS in the shell)
npm run env:check   # compare env files against .env.example (names only)
npx prisma db seed  # development database: wipes every table, then creates the admin
npm run admin:local # local database: creates the admin, or resets its password, without wiping anything
npm run admin:add   # any database, live included: adds one new admin, changes nothing else (dry run without --confirm)
```

## The admin login

The site has one account, the owner's, with the ADMIN role. It signs in at `/login` (not linked anywhere on the site, not indexed) and reads the contact forms at `/admin/contact-forms`. There is no sign-up and no account email (no verification, no password reset).

All three take the login from `server/.env` only: `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` (8 to 128 characters) and `SEED_ADMIN_NAME`. If the terminal has its own, different value for one of these (left set from another site, say), they refuse and say which one to clear, because otherwise the terminal's value would silently win. The seed and `admin:local` refuse a different `DATABASE_URL` in the terminal for the same reason (`scripts/adminLogin.mjs`). The seed and `admin:local` create the account through better-auth's own sign-up (sign-up is opened for that process only, with `ALLOW_SIGNUP=true`), so its login accepts the password, then make it ADMIN and mark the email verified.

- `prisma/seed.js` wipes every table first. Never run it against a live database: set `IS_PRODUCTION_DATABASE=true` there, and the seed refuses.
- `npm run admin:local` changes nothing but that one account, and only on a database on this computer. It refuses when `IS_PRODUCTION_DATABASE=true`, `NODE_ENV=production` or `DATABASE_URL` isn't local.
- `npm run admin:add` is the one for the live database: it only ever adds one new ADMIN, in one transaction (the user and its password login together), and refuses, changing nothing, if that email already has an account or the new tables aren't there yet. Without `--confirm` it's a dry run that shows the database (host and name), whether that address came from `server/.env` or the terminal, and what it would add. For the live database, set only `DATABASE_URL` (and `DIRECT_DATABASE_URL`, for the migrate commands) in the terminal; the login still comes from `server/.env`.

## Setting up a database (live included)

`npx prisma migrate status` (read-only) shows which database `DATABASE_URL`/`DIRECT_DATABASE_URL` point at and what's pending. `npx prisma migrate deploy` then applies `20261214120000_init`, which only creates the new tables (`user`, `session`, `account`, `verification`, `contact_form`, `app_event`) and two enum types: no DROP, no rename, no change to any existing table. On the old Phoenix database it adds these beside the old `"User"`, `"ContactForm"` and `"Event"` tables and leaves those and their rows untouched (tested on a copy of the old design, 14 Dec 2026). `migrate status` reports the old `20250624195238_init` as "not found locally": that's expected, and `deploy` ignores it.

Never run `npx prisma migrate dev`, `migrate reset` or `db push` against the live database: `migrate dev` treats the old history as drift and offers to reset the database, which deletes everything.

Email templates live in `src/services/email/` and `src/views/`; both are listed in `vercel.json` `includeFiles`.
