# Operations

## Environments

| Piece | Where |
| --- | --- |
| Code | GitHub `wisnu-zxcs/sns-alpha2`, default branch `main` |
| Hosting | Vercel project `sns-alpha2` (production = `main`) |
| Database and auth | Neon project `sns-alpha2`, branches `production` and `vercel-dev` |

Vercel deployment protection (SSO) is enabled, so deployments also require a Vercel login. This is an extra layer on top of the app's own owner sign-in.

## Environment variables

| Variable | Purpose | Set by |
| --- | --- | --- |
| `DATABASE_URL` | Pooled Postgres connection | Vercel–Neon integration |
| `DATABASE_URL_UNPOOLED` | Direct connection for migrations | Vercel–Neon integration |
| `NEON_AUTH_BASE_URL` | Auth URL of the Neon branch | You or the builder, from Neon |
| `NEON_AUTH_COOKIE_SECRET` | Signs session cookies (32+ chars) | Generated, stored only in Vercel |
| `OWNER_EMAIL` | The only email allowed in | You |

Secrets are never committed. `.env.example` lists the names only. To rotate the cookie secret, set a new value in Vercel and redeploy; everyone is signed out once.

## Deploying

1. Open a pull request. CI runs lint, type check, tests, migration consistency check, and build.
2. Vercel builds a preview for the branch.
3. When checks pass, merge to `main`. Vercel deploys production automatically.

A change that needs a new environment variable or migration must have both in place **before** merging.

## Database migrations

Normal path, from a machine that can reach Neon:

```bash
export DATABASE_URL_UNPOOLED="<direct connection string>"
npm run db:migrate
```

AI-builder path (sandbox without direct database access): apply the SQL file through the Neon connector inside a transaction on the `vercel-dev` branch, verify, repeat on `production`, then insert the migration into `drizzle.__drizzle_migrations` with `hash` = SHA-256 of the SQL file contents and `created_at` = the `when` value from `src/db/migrations/meta/_journal.json`. This keeps `npm run db:migrate` a safe no-op afterwards.

## Content seed

Content lives in `src/content/curriculum`. After changing it, run `npm run content:seed` to regenerate `src/db/seed/0001_curriculum_seed.sql` and commit the result; a test fails if the file is stale. The seed is idempotent (upserts, link tables rebuilt) and never touches learner data. Apply it after the migration, using the same route as migrations (Neon connector in a transaction on `vercel-dev`, verify, then `production`). Removing content from the catalog does not delete database rows; retire rows in a reviewed migration.

## Backup and restore

- Neon keeps point-in-time history for the project's retention window (currently 6 hours, set in Neon). Longer protection needs snapshots.
- Create a Neon snapshot before any risky migration, and periodically once learning history exists.
- Restore from the Neon Console or API by restoring a branch to a timestamp or snapshot.
- A user-facing JSON export of learning history arrives in Phase 7 (specification section 11). Until there is learning data, the only data is account and settings.

## Owner account

- Sign-up is disabled in Neon Auth and refused by the app.
- Change the password in **Settings**. There is no forgot-password page yet; if it is lost, reset it from the Neon Console.
- To change the owner email, update `OWNER_EMAIL` in Vercel and create the matching Neon Auth user. The existing `owner_profile` row is bound to the old auth user, so it must be reset by migration. Do this deliberately.

## Trusted domains

Neon Auth only redirects to allow-listed origins. Production aliases are listed. A new preview branch URL must be added in Neon Auth before sign-in works on that preview.
