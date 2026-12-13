# Srijan 2026 security audit

## Current login configuration

The administrator requested password-only access after the audit. This supersedes the historical MFA references and setup steps below. Configure ADMIN_EMAIL, ADMIN_PASSWORD_HASH (bcrypt cost 12) and JWT_SECRET on the API server. Only a matching existing active super_admin can log in. The configured hash is authoritative for portal login. The previous database password and authenticator cannot be used as fallback. Rotate the signing secret at cutover and use a unique password outside chat for production. Removing the second factor increases the impact of password disclosure.

13 December 2026. Phase 2 review and local synthetic verification. No production probes, credential changes, provider settings changes or deployments were performed by the auditor.

**Release decision ? hold production rollout.** The local changes passed 15 automated test groups. The exposed database identity, provider configuration, live logging and deployment revision require owner verification. Preserve the incident evidence before cleanup. The Phase 2 sections below supersede the earlier test scope.

## Phase 2 findings by severity

| Severity | Finding | Status |
| --- | --- | --- |
| Critical | MongoDB driver advisories and prior database credential exposure | Updated to Mongoose 9 and its patched driver. The historical credential still requires containment and rotation. |
| High | Dependency findings in the router, build toolchain, spreadsheet library and server parsing stack | Compatible updates and removal of the affected spreadsheet parser. Final npm audits returned zero known issues. Package advisories do not establish application exploitation. |
| High | Admin exports could proceed using cached results after a session became invalid. Public and privileged responses could include unexpected database fields. | Revalidate and audit exports. Allowlist event, registration and attendance fields. Enforce live role and session checks, including on each page. |
| Medium | Dashboard loaded entire registration records. Admin pages prefetched unnecessary participant data. Audit descriptions included names or free text. | Database aggregation and masked dashboard email, reduced prefetch, field projections and redacted structured logs. Legacy logs remain preserved. |
| Medium | Missing browser policies, inconsistent CDN cache controls and incomplete abuse visibility | Added API and Vercel controls, rate limits, anti-framing, no-index directives and alert thresholds. Verify actual edge behavior before release. |
| Low | Console diagnostics and stale setup guidance | Removed app console diagnostics, suppressed production debug calls, updated runbook and automated release checks. |

## Phase 2 verification results

| Automated tests | Passed | Evidence and scope |
| --- | ---: | --- |
| server/security.test.js | 10 | Local Express requests with synthetic models. Anonymous and coordinator checks, signed expired and invalid JWTs, disabled users, MFA replay, session revocation, settings, event privacy, rejection of markup, database operators, mass assignment, oversized bodies and uploads, throttling, registration deadlines and response headers. |
| server/local-db.test.js | 1 | Fresh MongoDB 8.2 on loopback with authorization enabled. Real bcrypt hashing, login, settings, event update, registration, duplicate conflicts, filtered list and detail, dashboard, status and bulk status, attendance, export logs, synthetic deletion and logout. Turnstile was mocked. |
| server/migrations/verify-rls.mjs | 1 | Isolated in-memory PostgreSQL via temporary PGlite. Applied the actual migration twice to four synthetic tables with an existing permissive policy. Tested both browser roles, revoked table grants and helper execution, then regranted CRUD to verify RLS independently. No rows were visible, changed or removed and inserts failed. |
| server/monitor.test.js | 1 | Five synthetic failed logins generated one redacted alert. Mock receiver only. No raw client IP, credential or email in the captured log messages. |
| client/tests/security.test.js | 2 | Inspected release assets and deployment header rules. Local Chrome executed actual service and report modules under the configured CSP, with synthetic API responses. Checked registration payload and receipt, authorization headers, pagination, logout, browser storage, XLSX XML text escaping and six PDF signatures. |
| Total | 15 | Passed locally. No production records used. |

The application role test translated the Atlas template actions to local MongoDB privileges. Unauthenticated find, insert, update and delete returned authorization errors. The runtime role could not create admin records, remove activity logs or create indexes. A repeated normalized email in the same event failed with duplicate key 11000. The test created indexes from the actual Mongoose schemas. It did not execute the mongosh migration in Atlas. PGlite tested the SQL policy on fixture tables, not provider-managed auth or bypass roles.

The production client build passed. Rollup removed two misplaced purity annotations in Zod and produced the bundle. The release check found no source maps, selected private file types, database URI or known privileged key markers. The check also compares eligible secret values already supplied to its test environment. It is a pattern check and cannot prove absence of every possible secret. Do not supply live credentials to client builds. Both final npm registry audits returned zero known vulnerabilities. git diff --check passed.

### Repeatable verification

Use an isolated development workspace with Node 22.13 or newer and npm. Set TEST_MONGOD and TEST_CHROME to installed binaries if the Windows defaults differ. The database test starts its own disposable database with fresh credentials. It never accepts a remote database address. Set TEST_PG_ROOT to a separate temporary npm prefix containing @electric-sql/pglite for the legacy SQL check. It is a test utility outside the application dependency trees.

~~~powershell
npm.cmd --prefix client ci
npm.cmd --prefix server ci
npm.cmd --prefix client run build
node --test server/security.test.js server/local-db.test.js server/monitor.test.js
node --test server/migrations/verify-rls.mjs
node --test client/tests/security.test.js
npm.cmd --prefix client audit
npm.cmd --prefix server audit
git diff --check
~~~

## Phase 2 file-wise implementation

| Files | Change |
| --- | --- |
| client/vercel.json | CSP, HSTS, no framing, referrer and permissions policies, no indexing or shared caching for sensitive routes. |
| client/vite.config.js | Production public variable allowlist, URL checks, console and debugger removal. |
| client/src/contexts/AuthContext.jsx, services/adminService.js | Memory-only session, page hide and expiry cleanup, cache isolation, session checks across pages, summary-only prefetch and export authorization. |
| client/src/pages/admin/RegistrationsPage.jsx, ExportPage.jsx, utils/workbook.js, utils/pdfExport.js | Recheck authorization before PDF or XLSX output. Generate inline-string spreadsheets without formula parsing. Stop on report errors. |
| client/src/components/Footer.jsx, BrochureModal.jsx, hooks/useRegistration.js, services/registrationService.js, pages/admin/AttendancePage.jsx, DashboardPage.jsx, EventManagementPage.jsx | Remove console debugging. Existing visual layout retained. |
| server/server.js, middleware/security.js, middleware/auth.js | No-store across browser and CDN layers, HTTP security headers, strict bearer parsing, plain-text validation, export limits and cursor checks. |
| server/middleware/monitor.js, server/.env.example | Request IDs, per-process pseudonyms, redacted security events and optional HTTPS alert receiver. |
| server/controllers/adminController.js, models/Admin.js | Sanitized login records and Mongoose 9 compatible password hashing. |
| server/controllers/registrationController.js, attendanceController.js, adminRegistrationController.js, utils/privacy.js | Bounded reads of up to 100 records per response, projections, dashboard aggregation, masking and operation audit records. |
| server/controllers/eventController.js, settingsController.js, routes/adminRoutes.js | Preserve event controls during initialization, log event edits, remove free text from audit messages and require audited export approval. |
| client/package.json, server/package.json and both lockfiles | Patch dependencies, use Node watch instead of nodemon, replace SheetJS with the already-used fflate ZIP implementation. |
| server/security.test.js, local-db.test.js, monitor.test.js, migrations/verify-rls.mjs, client/tests/browser-fixture.js, client/tests/security.test.js | Regression, provider policy simulation, API, monitoring, bundle and browser tests. |

## Operating controls and residual limitations

- Admin requests require an explicit bearer header. No ambient login cookie is accepted. Exact browser origins, JSON-only mutations, rejection of multipart input and server-side authorization reduce CSRF and upload exposure. CORS alone does not authenticate callers. No public file-upload workflow exists.
- Render plain text with React escaping. Keep the restrictive script policy. The existing inline styling needs inline style permission. The allowed Turnstile origin is a trusted third party. Do not add raw HTML or script execution to display participant input.
- The dashboard masks email and omits phones. Active super administrators retain full contact fields for authorized roster, search and reporting tasks. The server limits each registration and attendance page to 100. Those screens load additional pages as needed for the existing client-side filters. Authorized users can still assemble a full roster. Browser-visible information, screenshots and downloaded files cannot be recalled. The export event records authorization and the client-reported count, not proof of a completed download.
- No payment processing or payment field is part of this registration model. Unknown payment fields are rejected at submission and excluded from registration projections. Do not store card details, credentials or payment proofs in free text.
- Security event counters are per process. Five events of the same error class in one minute or the first throttled request trigger a warning. Optional SECURITY_ALERT_URL receives only aggregate alerts over HTTPS in production. Use a secret-managed receiver and verify delivery with synthetic staging traffic. Forward stdout and application audit records to access-controlled, append-only storage. Monitor delivery gaps, export spikes, database role changes and database reads independently. Application logging is not atomic with all database writes. Direct DB access requires provider auditing.
- A failed browser logout request may leave a token valid for the remaining 15-minute lifetime. The fresh browser test did not erase existing browser copies or exercise every visual interaction. Prior local participant copies and downloads require controlled remediation after preservation. The client and API were exercised separately. Real challenge verification, proxy attribution, edge caching, MFA enrollment, TLS and external alert delivery require staging checks.
- Public success confirms only an ID. Duplicate conflicts can still imply prior membership. Per-IP limits are process-local. Multiple instances and distributed automation require shared edge limits. A database-backed identity with update rights is powerful even with collection restrictions. Keep it isolated.

## Proposed retention and deletion policy

The data owner must approve these suggested intervals against event obligations and applicable requirements before enabling any purge. No production TTL, purge job or automatic deletion was introduced.

| Data | Proposed handling |
| --- | --- |
| Participant and attendance records | Restrict use to event administration. Review 90 days after event closure. Resolve disputes and certificate obligations before authorized deletion or irreversible anonymization. Include linked attendance, email indexes and any derived copies. |
| Exported files | Store only on managed encrypted devices. Remove within seven days or immediately after the task, whichever is earlier. Prohibit public links and unmanaged copies. |
| Security and audit events | Review after 180 days. Preserve incident evidence under a documented hold. Limit access to responsible operators. |
| Backups | Set an approved expiry cycle and restrict restores. Reapply deletion decisions after recovery. Document any immutable copies and expiry dates. |

For a deletion request, verify the requester, identify linked records without disclosing others, check holds, obtain recorded approval, review affected counts and log the outcome without copying personal fields. Existing operational deletion endpoints do not constitute a full privacy purge. Credential rotation and evidence preservation take precedence over routine expiry during the open incident.

## Credential rotation checklist

- [ ] Preserve logs and record current database identities, grants, deployment IDs and secret owners. Never record secret values in tickets.
- [ ] Issue a new application-only Atlas credential, restrict its network and collection permissions, verify in staging and revoke the matching historical account after cutover. Check every other historical URI and any reused credentials.
- [ ] Replace JWT_SECRET with a fresh random value from a secret manager. Invalidate previous tokens and review active accounts, roles, recovery paths and password reuse.
- [ ] Reset exposed administrator passwords and verify individual TOTP enrollment. Reissue any compromised authenticator secret. Review Turnstile, webhook and provider credentials for reuse or exposure.
- [ ] Verify old credentials fail through approved provider controls. Record owner, completion date and follow-up log review. Coordinate history cleanup separately after preservation.

## Production deployment checklist

- [ ] Obtain incident and deployment approval. Preserve evidence, restrict affected public reads, and verify the actual deployed commit, frontend domain, API host and project roots.
- [ ] Use the reviewed lockfiles, supported Node runtime and separate staging secrets. Keep server credentials out of Vercel client variables, build logs and preview environments.
- [ ] Review a backup and rollback plan, validate target permissions and indexes, and apply only the relevant migrations with a separate operator identity. Verify Atlas TLS, encryption at rest, backups and private networking.
- [ ] Configure the exact frontend origin, trusted proxy ranges, Turnstile hostname and keys, JWT signing secret, MFA map and HTTPS alert receiver. Match client/vercel.json connect-src to the actual API origin.
- [ ] Enforce HTTPS at ingress. Verify Vercel and backend headers including HSTS, CSP, permissions policy, frame blocking, no indexing and CDN no-store on successful, rejected and error responses. Ensure no proxy overrides private cache settings.
- [ ] Set shared edge limits and log redaction, test alert routing and establish a monitored incident owner. Sanitize URL query logging across providers.
- [ ] In staging, test real browser registration, deadlines, duplicates, individual and team events, login and logout, reports, pagination, attendance, bulk actions and role denials. Confirm no legacy open API host or preview can bypass the controls.
- [ ] After explicit deployment approval, monitor errors and authentication failures, confirm restricted production access and complete rotation. Roll back to a protected build or maintenance mode if required.



## Phase 1 findings and incident scope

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

The public React provider requests only registration availability. The response contains the global flag, public event slugs that are currently open and a closure message when globally closed. Full event data and settings require an active super_admin. Deploy the backend and client together. An older API without the availability array causes the new client to show registration as closed.

All paths below have the /api prefix. GET routes also handle HEAD under Express.

| Access | Methods and paths |
| --- | --- |
| Public metadata | GET /health, /settings/registration |
| Active super_admin | GET /events, /events/:id, /admin/settings/registration |
| Public submission | POST /registrations with validated JSON, challenge, global and event flags, deadline and duplicate checks |
| Public authentication | POST /admin/login with email, bcrypt password and TOTP |
| Active super_admin | GET /admin/me and /admin/dashboard, POST /admin/logout |
| Active super_admin | GET /registrations, /registrations/stats and /registrations/:registrationId, DELETE /registrations/:registrationId |
| Active super_admin | PATCH /admin/registrations/:id/status, POST /admin/registrations/bulk-status and /admin/registrations/bulk-delete |
| Active super_admin | POST /admin/attendance/mark, GET /admin/attendance and /admin/attendance/stats |
| Active super_admin | PATCH /admin/settings/registration, GET /admin/activity-log, PUT or PATCH /events/:id |
| Removed | GET /registrations/check and POST /admin/seed have no dedicated handlers |

POST /admin/exports requires an active super_admin. The browser checks authorization immediately before generating each report from privileged list data. Already downloaded files cannot be revoked. The server cannot independently log browser file saves. Old offline browser copies were left intact to preserve evidence and avoid losing pending records. The patched UI ignores them. A duplicate submission still returns 409 and can indicate a conflict after successful verification.

## Required configuration and rollout

1. Use a separate staging database with synthetic data. Confirm a restorable backup and inventory existing indexes, grants and policies before any production migration. Review server/migrations/atlas-role.json, substitute the actual database name, and verify action and resource support in the target Atlas project. Assign only this scoped role to a new application identity. No role management, schema management, unrestricted network access or browser database credentials. MongoDB uses collection permissions and application checks here. It does not implement PostgreSQL RLS. The role necessarily has participant deletion and admin update capability for the API. Protect it accordingly.
2. Use a separate migration identity to run server/migrations/registration-indexes.js in mongosh against the selected application database. Check each index definition first. Stop on conflicting definitions or duplicate keys and reconcile separately without deleting records. Index creation is additive and may partially complete. The application checks registration indexes before serving database requests. Legacy registrations remain unmodified and are checked using existing email fields. New records enforce event and normalized email uniqueness across all team roles. Keep old writers offline during cutover. For rollback stop writes, retain previous indexes, and remove only indexes documented as newly created if necessary. Do not restore anonymous handlers.
3. For an existing legacy Supabase installation only, capture full schema, policies, ACLs and function permissions, review custom grants and privileged service keys, then apply server/migrations/deny-browser.sql in staging first. It assumes the four original tables and Supabase roles. The transaction denies anon and authenticated access even with permissive legacy policies, forces RLS and revokes helper execution. Privileged bypass roles require separate control. Use the captured ACLs, RLS flags and policy definitions for rollback in a transaction. supabase_schema.sql is for fresh installations. No SQL runs in the active application.
4. Set NODE_ENV=production, exact HTTPS CLIENT_URL, MONGO_URI with explicit database and verified TLS, a fresh high-entropy JWT_SECRET of at least 32 random bytes, and ADMIN_TOTP_KEYS as a secret JSON map from each verified administrator's MongoDB object ID to an independent 32-character uppercase Base32 secret. Provision existing active super_admin users through a trusted operator. Use bcrypt cost 12, 14 or more characters and at most 72 UTF-8 bytes for new passwords. Enroll authenticators out of band with SHA-1, six digits and 30-second periods. Keep clocks synchronized. A new login invalidates the previous session. A failed logout request can leave a token usable until expiry. The current client holds the token only in memory. Refresh requires login. XSS and access to an unlocked admin device remain risks.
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

## Historical Phase 1 verification

- node --test server/security.test.js passed all eight groups. Tests cover anonymous denial across 19 requests, role and account checks, settings privacy, origin and payload rejection, challenge and registration closure, confirmation and duplicate privacy, OTP replay, logout and throttling.
- npm.cmd --prefix client run build passed. git diff --check passed.
- Tests use local HTTP, synthetic models and mocked challenge responses. No database migration, provider permission check, real challenge exchange, browser end-to-end run, concurrent database write test, or production probe was performed. Validate these in staging. See [Supabase RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
