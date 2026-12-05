# Buyer handover guide

This document is an operational handover checklist for a buyer of GymTracker. It is not a substitute for a signed asset-purchase and intellectual-property agreement.

## Assets included in a source-code sale

Confirm each item in the signed agreement and asset inventory:

- Git repository and source code at the agreed commit.
- Prisma schema and complete migration history.
- Database schema and migration history only; no production records, test accounts or sample rows.
- Setup, environment-variable and deployment documentation.
- Application screenshots and other original project assets that the seller is entitled to transfer.
- Any domain, brand, social account, hosting project or storage resource only if explicitly listed and legally transferable.

## Services and accounts

The buyer should create or control their own accounts and credentials for:

- MySQL-compatible database hosting.
- Vercel hosting and Vercel Blob storage.
- Resend email delivery.
- Domain registrar and DNS, if a domain is included.
- Analytics and any other external integrations.

Do not transfer personal account passwords or reuse the seller's API keys. Rotate and revoke seller credentials after the handover. Never include production secrets in this repository or in the sales listing.

## Fresh installation checklist

1. Clone the agreed repository commit.
2. Install the Node.js version stated in the README and run `npm ci`.
3. Configure all required environment variables using buyer-owned services.
4. Run `npm run db:generate`.
5. Create a new, empty MySQL database and a separate shadow database.
6. Review the migration history, then run `npm run db:migrate:deploy`. This creates the tables and constraints without copying production records.
7. Do not run `npm run db:seed`, `npm run db:seed:local`, `npm run db:seed:production` or `npm run db:seed:all` for the handover database. Do not import the production SQL export. The delivered database must contain zero rows; the buyer can decide independently whether to add their own catalogue data later.
8. Run `npm run typecheck`, `npm run lint` and `npm run build`.
9. Deploy to a buyer-owned hosting project.
10. Test registration, login, password reset, image upload, workout tracking, weight history, nutrition and admin access.

Do not run development migration or seed commands against a production database without a backup and explicit review.

## Data and privacy

- Do not hand over real users' personal data unless the sale agreement, lawful basis, privacy notices and applicable data-protection requirements have been reviewed.
- Transfer source code and database migrations only. The buyer's database must be newly created and contain the schema but zero rows. Do not provide production SQL exports, real user records, test accounts or seeded catalogue rows.
- If any personal data must be migrated, document the data categories, purpose, legal basis, security controls, retention and deletion plan.
- Remove test accounts, tokens, logs and personal information from demo environments before publishing screenshots or access details.

## Intellectual property and third-party components

Before closing, prepare an inventory of:

- Original code and assets created by the seller.
- Third-party packages and their licenses.
- Fonts, icons, images and other media, including their license/ownership status.
- Any code or assets contributed by other people.
- Open-source notices and obligations.

A buyer can only receive rights the seller actually owns or is authorized to transfer. The signed agreement should state whether the transaction is an exclusive license or an assignment of transferable intellectual-property rights, and list excluded third-party components.

## Closing checklist

- [ ] Buyer has inspected a working demo.
- [ ] Buyer has received the agreed source commit and verified a fresh install against a newly created, schema-only database with zero rows.
- [ ] Asset inventory and exclusions are signed.
- [ ] Intellectual-property and third-party-license review is complete.
- [ ] Payment and escrow conditions are satisfied.
- [ ] Repository ownership/access is transferred as agreed.
- [ ] Domain, hosting, database and storage ownership are transferred only where included.
- [ ] Secrets are rotated; seller access is removed after acceptance.
- [ ] User-data handling and deletion/retention responsibilities are documented.
- [ ] Any agreed transition support and its time limit are documented.
