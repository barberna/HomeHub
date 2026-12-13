# HomeHub contributor guide

Read this guide before editing. See README.md for setup and architecture. GitHub Issues hold acceptance criteria and handoffs. GitHub Projects tracks priorities. Keep one task record per change.

## Scope and ownership

- Start from the issue, expected behavior, allowed paths and test plan. Check the branch and working tree first. Preserve other people's edits. Work on a task branch from `Working`.
- The primary agent gives each specialist the issue, this guide, owned files, interfaces and expected checks. Each specialist confirms the scope and relevant conventions before editing. Use one writer per file. Request a handoff before crossing boundaries.
- Client work belongs in `client/src/features/<feature>/`. Share reusable UI, routing, layout and types in `client/src/shared/`. Keep feature tests beside their code. Preserve keyboard access, loading, empty and error states.
- Server work belongs in `server/src/features/<feature>/` or the existing `server/src/setup/` module. Keep HTTP handling separate from service calls and fixtures. Preserve route order, response shapes and access checks.
- The primary agent coordinates shared routing, app entry points, lockfiles, database changes, CI and integration. Never edit generated Prisma code by hand. Keep credentials, household data and private logs out of commits and GitHub.

## Specialist review

The primary agent checks all three areas on every issue. Assign the relevant specialist when a change affects that area. These are task roles, not persistent background processes.

- **Database specialist** owns changes to `server/prisma/`, `database/bootstrap/`, database clients and persistence logic. Review data integrity, privileges, compatibility and recovery before changing the schema. Test migrations on an isolated database and document rollback or recovery steps. Never migrate a live database as part of CI.
- **Security reviewer** works independently from the implementer. Review changes to authentication, authorization, request handling, integrations, dependencies, secrets and workflows. Check server-side access control and negative test cases. Report sensitive findings privately. The implementer addresses findings and the reviewer verifies fixes.
- **Documentation specialist** compares the final diff with the README, setup instructions, API notes and examples. Update affected documentation in the same pull request and give the primary agent a concise issue handoff. Keep task history out of the repo.

Before requesting review, the primary agent records QA, database, security and documentation outcomes in the pull request. For each, state what was checked, what remains open or why it was outside scope. Call out any missing review. Resolve blocking findings before recommending a merge.

## Readability and review

- Use descriptive names, direct control flow and small functions with a clear purpose. Use PascalCase for React components and camelCase for functions and hooks. Give exported data contracts explicit types. Narrow unknown values before use.
- Prefer existing patterns over new abstractions. Explain constraints and unusual choices in comments. Remove stale comments and unused imports in edited logic. Avoid unrelated cleanup.
- Follow the root Prettier and Oxlint settings. Format only edited code. Keep mechanical moves separate from logic changes. Review the diff for unnecessary churn, hidden dependencies and unclear error paths.

## Quality checks

- Run focused Vitest checks during development. Run `npm run verify` from the root before handoff. Use `npm.cmd` on Windows if needed. Check any other edited files with `npx prettier --check <paths>`. For legacy files, limit formatting to the edited sections.
- For user-visible or cross-module changes, use a separate QA reviewer. Give QA the acceptance criteria and base revision first. QA derives independent cases, checks regressions and reports evidence directly to the primary agent. QA may own assigned test files only. The implementer fixes production defects and QA retests them. If independent review is unavailable, disclose that gap.
- Run the separate integration suite described in README.md for changes to auth behavior, setup, persistence or migrations. Use only the dedicated test database, one suite at a time. Report skipped checks explicitly.

## Delivery

Only the primary agent updates GitHub, pushes task branches and opens pull requests. Include scope, changed paths, checks, remaining risks and next action. Link the issue and update its status. Keep `Feature` as reference. Target `Working` for integration and `main` for a separately reviewed release. Never push directly to either target or enable auto-merge. Wait for the developer's explicit approval for each merge.
