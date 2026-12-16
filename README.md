# Borough Growth

Next.js App Router site with a real enquiry form, PostgreSQL storage, a private team inbox, and optional email alerts. The prior static production site is not affected by importing this branch.

## Run locally

1. Use Node.js 22 or 24. Run `npm ci`.
2. Copy `.env.example` to `.env.local`. Set a PostgreSQL connection string and two different random secrets. On your own machine generate each with:
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`
3. Run `npm run db:migrate`, then `npm run dev`. If your database credentials have restricted privileges, run `db/001-initial.sql` first as the database owner.
4. Submit an example enquiry on the homepage and open `/team/leads` to confirm it was stored. The browser sign-in username is `team`; the password is `LEAD_INBOX_SECRET`. Share that secret securely with authorized team members only. Rotate it if access changes.
5. Run `npm test` and `npm run build` before deploying.

## Deploy to Vercel

- Use a commercial-eligible plan and import the private GitHub repository as a Next.js project. Start by deploying the migration branch as a preview, then merge it when the flow is verified. No existing production URL needs to change before that.
- Use a PostgreSQL database (for example Neon). Use the provider's pooled TLS connection string for `DATABASE_URL`; apply `db/001-initial.sql` using the database's SQL console. Preview should use a separate database or isolated database branch.
- Configure `DATABASE_URL`, `LEAD_RATE_SECRET`, `LEAD_INBOX_SECRET`, and the HTTPS production origin in `SITE_URL`. Use environment settings, never GitHub source. Vercel preview origins are accepted via Vercel's system environment variables.
- Optional: verify a sending domain with Resend, then set `RESEND_API_KEY`, `LEAD_ALERT_FROM`, and `LEAD_ALERT_TO` for the team. Alerts contain only an inbox link, not customer details. Enquiries are stored even if an alert fails. Do not enable preview email delivery to production recipients.
- Test a submission from the deployed HTTPS site and confirm one row in the inbox before forwarding traffic. Remove the test row from the database. The inbox is read-only and only shows the latest 50; manage retention and deletion directly in PostgreSQL.
- The contact form keeps the last request key when retrying the same entry, so a timeout does not create a second lead. Rate-limiting uses hourly database buckets; the app clears expired buckets on successful submissions. The email bucket works on any host, and Vercel's trusted forwarded client IP enables an additional short-lived network bucket. Configure a platform rate-limit rule if spam volume grows.

The photos are AI-generated illustrations, not client projects. Outfit is distributed under the font licence in `public/outfit-OFL.txt`.
