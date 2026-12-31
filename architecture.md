# KRISHI ONE architecture and MVP plan

## Platform strategy
- Flutter client: Android, iOS, Windows, Web-compatible UI.
- Next.js can be added later for a public SEO-focused website; the initial Flutter web target is suitable for a private MVP preview.
- Supabase/PostgreSQL for identity, profiles, farms, crop cycles, farm records, posts, comments, follows, reports and research provenance.
- Object storage for media, with signed uploads and file-size/type validation.
- Trusted API/server functions for admin actions, moderation, notifications and external data providers.

## Offline-first design
1. Keep a local cache of the farmer's profile, farms, crop cycles and farm records.
2. Store user edits in a durable local outbox with UUID and client timestamp.
3. Sync when connectivity returns; use server timestamps and idempotency keys.
4. Resolve conflicts explicitly (last-write-wins only for low-risk notes; never silently overwrite financial or application records).
5. Show sync status: saved locally, syncing, synced, or needs attention.
6. Keep reference content cached with source date and expiry; label stale weather/market information clearly.

## MVP screens
- Home dashboard and quick actions
- Farm profile / farm list
- Crop cycle planner and field notes
- Community feed and post composer
- Farm cost, revenue and profit calculator
- Admin console shell: users, reports, research verification, settings and audit log

## Admin security
- Admin UI is not security. All privileged operations must be authorized server-side.
- Use role claims or a protected membership table, never a client-editable role field.
- Require MFA for admins, audit every moderation action, and use least-privilege access.
- Add separate moderator and admin capabilities; protect PII and export operations.

## Scientific content governance
Every recommendation should retain institution, source URL, publication date, crop/variety, location, trial type, treatment/dose/timing, outcome and limitations. Separate government/university trials from farmer observations. Do not publish unverified chemical recommendations as prescriptions.

## Release gates
- Automated unit/widget tests and device testing.
- Accessibility and Hindi/English localization review.
- Privacy policy, terms, consent, account deletion and data retention rules.
- Security/RLS penetration review and backup restore test.
- API source agreements, rate limits and freshness indicators.
- Android signing, Apple certificates/provisioning, Windows signing and production hosting.
