# Sale readiness status

This is a working checklist, not a certification that the application is production-ready.

## Confirmed from repository inspection

- Next.js, React, TypeScript, Prisma and MySQL-based architecture.
- User registration, login, password reset and profile workflows are implemented in source.
- Protected layout calls server-side authentication.
- Admin layout calls server-side admin authorization.
- Several repositories scope user-owned records by the authenticated user ID.
- Proprietary source-code license exists.
- Third-party notices file exists.
- Database migrations and a product seed script are present.
- A GitHub Actions workflow runs dependency installation, Prisma generation, TypeScript, ESLint and production build checks.

## Not yet independently verified

- A clean install and all CI checks passing on the sale branch.
- Full browser-level functional testing of every feature.
- Cross-account authorization testing for every server action and repository operation.
- Production backup and restore procedure.
- Password reset email delivery with buyer-owned Resend configuration.
- Image upload and deletion with buyer-owned Vercel Blob configuration.
- GDPR/privacy documentation and data-processing responsibilities.
- Complete third-party license and asset-rights audit.
- Domain, hosting and external-service transferability.
- Buyer handover rehearsal on a clean environment.

## Required before listing as a working product

1. Get a green CI run.
2. Perform a clean installation and deployment rehearsal.
3. Test every major workflow with two separate accounts and an admin account.
4. Review all user-facing data access and admin-only operations.
5. Complete a third-party code and asset license inventory.
6. Prepare privacy, terms, support and data-retention documentation appropriate to the intended sale.
7. Record a demo and prepare a truthful asset inventory.
8. Agree the exact intellectual-property transfer terms with the buyer.

Do not advertise revenue, active paying customers, security certification, GDPR compliance or complete test coverage unless independently substantiated.
