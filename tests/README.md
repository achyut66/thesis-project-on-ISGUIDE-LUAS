# Phase 2 checks

Run `npm ci` and `npx playwright install chromium`. Use the same Supabase URL in the Next.js build and test environment. Run `npm run build && npm start` in one terminal and the following commands in another.

- `npm run test:db` applies both migrations in memory to fresh and legacy PGlite databases. The auth schema and session claims are fixtures. Both paths check account deletion and isolation between users.
- `npm run test:browser` checks guest planning and reminders, calendar export, document extraction, AI drafts, map URLs, and mobile layouts. Notifications and the map response are simulated.
- `npm run test:account` uses isolated browser contexts and a simulated Supabase API to test manual planner copies, local task recovery after schema availability returns, feedback retry, reviewer pagination, save retries and non-reviewer redirects.

Browser checks default to http://127.0.0.1:3000. Set TEST_URL for a different local port.

## Hosted deployment

Check migration history before deployment. The initial migration supports a legacy user_tasks table with boolean completed, completed_at and created_at columns. Confirm those types and check for duplicate (user_id, task_id) pairs before applying it. Duplicates abort the transaction. Existing rows are never automatically deduplicated.

Apply pending migrations in timestamp order. Do not replay an already applied initial migration. Check existing policies, functions and constraints for conflicts on partially migrated projects. After deployment, verify real sign-in, planner transfer between two sessions, task sync, feedback submission and reviewer access using designated test accounts.

### Read-only hosted schema check

Run `node tests/phase2-schema.mjs` to check the configured Supabase REST API
with the public project key. Each query requests zero rows. A failure means
the schema is unavailable to this client. Check the actual database, API
permissions and schema cache before applying any migration. Success does
not verify signed-in access or writes.

## Diagnosing a legacy deployment

Run [the read-only preflight](phase2-preflight.sql) in the Supabase SQL Editor
and check migration history before choosing a repair.

| API symptom | Effect | Check |
| --- | --- | --- |
| Missing user_tasks.status or updated_at | Account progress cannot sync reliably | Compare legacy columns and duplicate counts with the initial migration requirements above. |
| Missing profiles.planner | Account planner copies fail | Verify profile ownership and session policies before applying the pending planner migration. |
| PGRST205 for feedback | Submission fails | Confirm the table is absent in SQL. If it exists, inspect API access and schema cache. |

For a legacy database awaiting both migrations, use the migrations in order.
The initial migration creates feedback. Running the standalone feedback repair
first would cause that migration to fail. Use [the feedback repair](../supabase/repairs/missing_feedback.sql)
only when the initial migration is already deployed and just that table is absent.

For already migrated databases, check that delete_my_account explicitly removes
the caller's user_tasks rows or that the foreign key cascades on account deletion.
Editing an applied migration does not update an existing function.
Repeat the API check and signed-in checks after deployment.
