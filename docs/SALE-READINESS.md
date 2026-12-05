# Sale readiness status

This checklist distinguishes repository evidence from work that still requires hands-on verification. Passing CI is not a security certification or proof that every user workflow works in production.

## Confirmed from repository inspection

- Next.js App Router application using React, TypeScript, Prisma and a MySQL-compatible database.
- Registration, login, password change, forgot-password and reset-password flows exist in source.
- JWTs use HS256, a seven-day expiry, a minimum 32-character configured secret and database-backed token-version invalidation.
- Authentication cookies are HttpOnly, SameSite=Lax and Secure in production.
- Protected application layout calls server-side authentication; admin layout calls server-side admin authorization.
- Reviewed exercise, workout, workout-session, weight-log, goal and meal data access patterns include user scoping in the inspected repository methods/actions.
- Password-reset tokens are random, SHA-256 hashed in storage, expire after 30 minutes and are marked used after reset.
- Password-reset responses do not reveal whether an email address is registered.
- A proprietary source-code license and a third-party notice file exist.
- CI workflow is configured for dependency installation, Prisma generation, TypeScript, ESLint and production build.
- A public landing page, base metadata, robots policy and sitemap have been added on the sale-readiness branch.
- Baseline HTTP response headers have been configured.

## Current CI status

The latest workflow run for the current branch commit is still being processed at the time this file was last reviewed. Earlier runs for preceding commits passed. Re-check the latest run before representing the current head as CI-verified.

## Security and operational items still requiring verification

- Login has no verified global/IP-based rate limit in the inspected code. Password-reset throttling is per account and should be supplemented with abuse protection.
- Exercise image uploads are available to authenticated users and use public Blob storage. Review quota/abuse limits and confirm ownership/deletion policy.
- WebP validation currently checks the RIFF prefix but does not verify the WEBP marker. Tighten content validation before production use.
- Run a complete cross-account authorization test for every user-owned action and repository method; sampled inspection is not complete coverage.
- Test password reset and email delivery with buyer-owned Resend configuration.
- Test image upload and cleanup with buyer-owned Vercel Blob configuration.
- Confirm production database backup and restore, and test restore in a separate environment.
- Confirm production deployment and environment configuration on a buyer-owned or explicitly transferable hosting account.
- Complete a full dependency and bundled-asset license inventory. The current third-party notice identifies Sharp but is not a complete SBOM/license audit.
- Review privacy notices, terms, data retention, deletion, processor agreements and GDPR responsibilities with an appropriate professional. Do not claim GDPR compliance based only on code review.
- Verify domain, hosting, database, storage, email and analytics transferability. No external account or secret transfer has been performed.
- Rehearse buyer handover from a clean clone using only documented instructions.
- Test the new landing page and metadata on the actual deployed preview and verify canonical URL / APP_URL configuration.

## Required before advertising as a fully working production product

1. Obtain a green CI run for the exact sale branch head.
2. Run a clean installation and deployment rehearsal.
3. Perform browser-level end-to-end testing of registration, login, password reset, workouts, sessions, exercise management, weight history, progress, goals, meals, nutrition and admin functions.
4. Perform two-account isolation tests and admin authorization tests.
5. Add and verify abuse controls for login and public reset flows.
6. Review upload validation, storage permissions, quotas and deletion behavior.
7. Complete the third-party dependency and asset license inventory.
8. Prepare privacy, terms, support and data-retention documentation appropriate to the intended sale.
9. Record a demo and prepare a truthful asset inventory.
10. Agree the exact intellectual-property transfer terms with the buyer.

## Claims not to make without independent evidence

Do not advertise revenue, active paying customers, security certification, complete test coverage, GDPR compliance, guaranteed scalability or a fully production-verified deployment unless independently substantiated.

Do not include real user data, credentials, API keys, production database exports or private reset links in a public demo or sales package.
