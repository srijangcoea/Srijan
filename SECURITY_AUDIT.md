# Srijan 2026 security audit

13 December 2026. Local source and synthetic tests only. No remote changes.

## Decision

Treat the MongoDB credential as compromised. Preserve evidence and restrict access urgently. The running deployment may still be exposed. The reviewed frontend routes are /register and /register/:eventId. No /registration page appears in client/src/App.jsx. The confirmed authorization defects are in the Express API, independently of the page used.

## Findings by severity

| Severity | Confirmed in the reviewed revision | Local remediation |
| --- | --- | --- |
| Critical | Registration list, detail, statistics and delete accepted anonymous requests. A duplicate lookup returned an existing ID. | Require an active super_admin for all reads and mutations except creation. Remove duplicate lookup. |
| Critical | The MongoDB username and password in server/.env.example at 3eb5753 match ignored server/.env. Other historical database URIs appear in server/config/db.js and documentation. Validity and production reuse are unknown. | Server-only configuration, TLS, no connection fallback. Rotate affected credentials separately. |
| Critical | Hardcoded admin password and JWT fallback, public seed handler and startup code that could reset or elevate an account. | Remove bootstrap and fallback secrets. Require a pre-provisioned active account, MFA and fresh signing key. |
| High | Authenticated coordinators could reach unscoped admin and event operations. Seven-day bearer tokens had no server-side logout. | Deny coordinators, reload role on every request, verify issuer and audience, use 15-minute sessions with server-side revocation. |
| High | Legacy SQL allowed direct inserts and separate setup instructions allowed broad authenticated reads. Actual use is unknown. | Restrictive RLS and privilege revocation. Remove insecure setup instructions. |
| High | Browser storage retained participant dossiers and the API returned the saved document. | Confirmation ID only, memory-only participant cache and no automatic replay of old offline records. |
| Medium | Event updates accepted arbitrary fields, searches used user regex, requests accepted broad origins, and exceptions exposed internal details. | Field allowlists, scalar validation, fixed Mongoose operators, escaped literal searches, exact origins, bounded JSON and generic errors. |
| Medium | Login lacked throttling. Registration relied on a pre-insert duplicate check and ignored event deadlines. | Per-IP limits, verified challenge, deadline and open-state checks, partial unique multikey index. |

## Evidence and scope

Reviewed 51 reachable commits across local refs using pattern matching on Git objects, project source and local environment files. Checked built client JavaScript for historical credential strings, database URI markers, privileged environment names and private keys. No matches in that build. Generated dependencies, binary media, remote-only refs, unreachable objects, encoded secrets and external secret stores are outside the assurance of this scan. No secrets are printed here.

No production site, API, hosting, Atlas, Supabase or database activity logs were accessed. No local operational logs were found. The existing security-report.json is an npm audit artifact with zero reported issues at generation time. Its SHA-256 is B7E2FFA4AF1EF5B36E16C56640D1F4C265E68A0C3C37099ADAA6DD8C1A524D8E. It provides no evidence of participant access. It and the pre-existing PageTransition.jsx edit were left untouched.

Unauthorized viewing, copying, changes and deletion remain undetermined. Potentially exposed fields include names, email addresses, phones, colleges, branches, years, teams, member lists, event choices, IDs, status, rejection reasons and timestamps. Database credential exposure could extend to other collections within that identity's actual grants. No victim count, breach date or production deployment revision was established.

### Incident response pending approval and access

1. Preserve provider exports before retention expires. Obtain Vercel access logs and deployment history, the actual API host logs (the client default points to Render), Atlas access and database audit records, application activitylogs, identity changes, backups and Git access records. Preserve any legacy Supabase logs if used. Store restricted, immutable copies with UTC range, source, collector and SHA-256. Keep raw query strings restricted because old duplicate checks included email addresses.
2. Restrict public access to affected API reads, deletions and seed operations at ingress while preparing the fix. Restrict Atlas networking to the application egress or a private endpoint. Confirm the deployed commit and API target. No production containment was executed.
3. Replace the exposed database identity, revoke the old one, review all historical URI accounts, rotate JWT signing material and any default or reused admin passwords, revoke sessions and verify all privileged users. Keep secrets out of Git, issue trackers, shell arguments and client builds. History cleanup requires separate coordination after preservation and rotation.
4. Correlate successful registration reads and deletes, response sizes, request IDs, login and seed traffic, identity and role changes, database reads and writes, and backup differences. Distinguish legitimate admins from unknown callers. A page view or a missing audit entry cannot establish whether data was read. Escalate confirmed access to the incident lead for notification review.

## API inventory after the patch

All paths below have the /api prefix. GET routes also handle HEAD under Express.

| Access | Methods and paths |
| --- | --- |
| Public metadata | GET /health, /events, /events/:id, /settings/registration |
| Public submission | POST /registrations with validated JSON, challenge, global and event flags, deadline and duplicate checks |
| Public authentication | POST /admin/login with email, bcrypt password and TOTP |
| Active super_admin | GET /admin/me and /admin/dashboard, POST /admin/logout |
| Active super_admin | GET /registrations, /registrations/stats and /registrations/:registrationId, DELETE /registrations/:registrationId |
| Active super_admin | PATCH /admin/registrations/:id/status, POST /admin/registrations/bulk-status and /admin/registrations/bulk-delete |
| Active super_admin | POST /admin/attendance/mark, GET /admin/attendance and /admin/attendance/stats |
| Active super_admin | PATCH /admin/settings/registration, GET /admin/activity-log, PUT or PATCH /events/:id |
| Removed | GET /registrations/check and POST /admin/seed have no dedicated handlers |

Exports are generated in the browser from privileged list data. Already downloaded files cannot be revoked. The server cannot independently log browser file saves. Old offline browser copies were left intact to preserve evidence and avoid losing pending records. The patched UI ignores them. A duplicate submission still returns 409 and can indicate a conflict after successful verification.

## Required configuration and rollout

1. Use a separate staging database with synthetic data. Confirm a restorable backup and inventory existing indexes, grants and policies before any production migration. Review server/migrations/atlas-role.json, substitute the actual database name, and verify action and resource support in the target Atlas project. Assign only this scoped role to a new application identity. No role management, schema management, unrestricted network access or browser database credentials. MongoDB uses collection permissions and application checks here. It does not implement PostgreSQL RLS. The role necessarily has participant deletion and admin update capability for the API. Protect it accordingly.
2. Use a separate migration identity to run server/migrations/registration-indexes.js in mongosh against the selected application database. Check each index definition first. Stop on conflicting definitions or duplicate keys and reconcile separately without deleting records. Index creation is additive and may partially complete. The application checks registration indexes before serving database requests. Legacy registrations remain unmodified and are checked using existing email fields. New records enforce event and normalized email uniqueness across all team roles. Keep old writers offline during cutover. For rollback stop writes, retain previous indexes, and remove only indexes documented as newly created if necessary. Do not restore anonymous handlers.
3. For an existing legacy Supabase installation only, capture full schema, policies, ACLs and function permissions, review custom grants and privileged service keys, then apply server/migrations/deny-browser.sql in staging first. It assumes the four original tables and Supabase roles. The transaction denies anon and authenticated access even with permissive legacy policies, forces RLS and revokes helper execution. Privileged bypass roles require separate control. Use the captured ACLs, RLS flags and policy definitions for rollback in a transaction. supabase_schema.sql is for fresh installations. No SQL runs in the active application.
4. Set NODE_ENV=production, exact HTTPS CLIENT_URL, MONGO_URI with explicit database and verified TLS, a fresh high-entropy JWT_SECRET of at least 32 random bytes, and ADMIN_TOTP_KEYS as a secret JSON map from each verified administrator's MongoDB object ID to an independent 32-character uppercase Base32 secret. Provision existing active super_admin users through a trusted operator. Use bcrypt cost 12, 14 or more characters and at most 72 UTF-8 bytes for new passwords. Enroll authenticators out of band with SHA-1, six digits and 30-second periods. Keep clocks synchronized. A new login invalidates the previous session. A failed logout request can leave a token usable until expiry. Session storage is JavaScript-readable, so XSS remains a risk.
5. Configure a Cloudflare Turnstile widget for the exact site hostname. Set TURNSTILE_SECRET and TURNSTILE_HOSTNAME on the API and VITE_TURNSTILE_SITE_KEY on the client. Verification fails closed if missing. Only the public site key and VITE_API_URL belong in the client. Use an HTTPS API or same-origin /api proxy. VITE_BACKEND_URL is a legacy development proxy fallback. Set no privileged VITE_ values. Verify TLS termination and HTTPS redirects at ingress, cluster encryption and backup encryption in Atlas. [Atlas encryption documentation](https://www.mongodb.com/docs/atlas/security-encryption-at-rest-overview/) describes provider-managed disk encryption. The live cluster was not verified.
6. Set TRUSTED_PROXY only to verified proxy addresses or CIDRs that overwrite forwarded headers. Test client IP attribution. Apply shared edge limits across replicas. In-process limits are 180 requests per minute, 5 logins per 15 minutes and 20 registration attempts per 10 minutes per IP. Process restarts reset them. Configure ingress body limits and log retention. JSON is limited to 32 KiB. Bulk actions support at most 500 IDs per request.
7. Verify global and event flags and deadline instants before opening. New global settings default closed. Reopening globally preserves event closures. Check administrator login, registration, export and logout with synthetic staging accounts. Verify anonymous denials and absence of privileged credentials in the actual release bundle. Obtain approval for deployment and rotation.

## File changes

| Files | Change |
| --- | --- |
| server/server.js, config/db.js | Origin, body, cache, sanitized access logging, TLS and index checks |
| server/routes/adminRoutes.js, registrationRoutes.js, eventRoutes.js | Role enforcement and public route removal |
| server/middleware/auth.js, totp.js, security.js, challenge.js, errorMiddleware.js | Session checks, MFA, rate limits, input validation, challenge and safe errors |
| server/controllers/adminController.js, adminRegistrationController.js, attendanceController.js | Remove bootstrap, enforce login controls, sanitize errors and searches |
| server/controllers/registrationController.js, settingsController.js, eventController.js | Minimize responses, guard deadlines, enforce closures and allowlist updates |
| server/models/Admin.js, Registration.js, SiteSettings.js | Private session fields, uniqueness and closed defaults |
| server/migrations/*, supabase_schema.sql | Atlas role template, additive indexes and SQL lockdown |
| client/src/components/RegistrationForm.jsx, RegistrationChallenge.jsx, hooks/useRegistration.js, services/registrationService.js | Bot verification, remove public duplicate query and automatic local storage sync |
| client/src/contexts/AuthContext.jsx, pages/admin/AdminLogin.jsx, services/adminService.js, services/apiConfig.js | OTP, expiration, logout, memory cache and HTTPS |
| .gitignore, both .env.example files, README.md, README_ADMIN.md, client/src/REGISTRATION_SETUP.md | Secret exclusions and revised deployment instructions |
| server/security.test.js | Synthetic Express regression tests |

## Verification

- node --test server/security.test.js passed all eight groups. Tests cover anonymous denial across 19 requests, role and account checks, settings privacy, origin and payload rejection, challenge and registration closure, confirmation and duplicate privacy, OTP replay, logout and throttling.
- npm.cmd --prefix client run build passed. git diff --check passed.
- Tests use local HTTP, synthetic models and mocked challenge responses. No database migration, provider permission check, real challenge exchange, browser end-to-end run, concurrent database write test, or production probe was performed. Validate these in staging. See [Supabase RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
