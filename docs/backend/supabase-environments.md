# Supabase environments

DocFlow uses Supabase Auth and Postgres with tenant isolation enforced by RLS. The
application never uses a service-role key in the browser.

## Local development

1. Install the Supabase CLI using its official Windows instructions.
2. Run `supabase start`, then `supabase status` to obtain the local API URL and
   publishable key.
3. Copy `.env.example` to `.env.local` and set
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Run `supabase db reset` to apply committed migrations to the local database.
5. In Supabase Auth settings, keep email confirmation enabled and configure the
   local redirect URL `http://localhost:3000/auth/callback`.
6. Run the application with `npm run dev`.

## Staging and production

Create separate Supabase projects for staging and production in the organization
that owns DocFlow. Do not reuse project refs, database passwords, or API keys
between environments. Set the two `NEXT_PUBLIC_SUPABASE_*` values in each
environment's deployment settings; never commit `.env.local`, database
passwords, access tokens, or service-role keys.

Link and migrate each project independently:

```powershell
supabase link --project-ref <staging-project-ref>
supabase db push
supabase migration list

supabase link --project-ref <production-project-ref>
supabase db push
supabase migration list
```

Review the migration plan and take a provider-managed backup before applying
production changes. Configure automated backups and point-in-time recovery in
each Supabase project's database settings, then periodically restore a backup
to a separate non-production project and verify login, RLS, and tenant data.

Apply SMTP, site URL, redirect allow-list, password policy, connection pooling,
network restrictions, and backup retention separately in each project's
dashboard. This repository cannot provision Supabase projects or enable paid
backup features without the organization's Supabase access.

## Tenant access rules

The migration in `supabase/migrations/` creates the initial schema, role
checks, organization onboarding/invitation RPCs, audit records, and RLS policies.
Do not disable RLS or query using a service-role key for user-facing operations.
Application filters are convenience only; PostgreSQL policies are the
authorization boundary.
