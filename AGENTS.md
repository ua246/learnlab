# LearnLab product and engineering guide

## Product purpose

LearnLab is an early Build Week prototype for persistent Year 11 AQA GCSE Science progress. It gives a student and their teacher two useful views of the same structured academic record. A future ChatGPT app or Custom GPT can explain that record and help plan revision, but it must never become the source of truth.

## Current scope

The prototype includes a fictional logged-in state, student and teacher dashboards, a deterministic progress engine, API routes, and local JSON persistence. It deliberately excludes real pupil data, authentication, school information system integrations, notifications, production infrastructure, and OpenAI calls.

## User journeys

- A teacher opens Year 11 Science, filters by subject, identifies pupils below target or with overdue work, and opens a pupil detail panel.
- A student opens their dashboard, compares estimated and target grades, reviews assessment and homework history, and receives three explainable revision priorities.
- Both journeys read the same repository-backed data through the application API.

## Architecture

Next.js App Router provides pages and route handlers. Client dashboard components fetch view models from `/api`. Domain types and pure calculations live under `src/domain`; persistence is hidden behind `src/data/repository.ts`; orchestration and dashboard view models live under `src/services`. The JSON file in `data/seed.json` is a hackathon database substitute and can later be replaced by PostgreSQL without changing UI components.

## Data model

The core model covers users, students, teachers, classes, class memberships, subjects, specification topics, grade targets, assessments, topic-linked scores, homework, and homework assignments. Topic mastery is calculated from recent weighted scores, not stored as an invented AI judgement.

## API design

Read endpoints expose students, student detail and progress, classes, class rosters, and class insights. Mutation endpoints accept an assessment result and update homework status. Route handlers validate input, return useful JSON errors, and call services rather than reading files directly.

## Security boundaries for a future release

The central database is the system of record. AI may explain retrieved records, but it must not invent progress, grades, submissions, identities, or permissions. Production identity must come from per-user OAuth/session claims at the backend; never trust a model or client to choose an arbitrary student ID. Students may read only their own records. Subject teachers may read assigned classes and subjects. Form tutors may read approved cross-subject summaries. Administrators manage enrolment and permissions.

Real deployment also requires audit logs, consent, data minimisation, retention and deletion controls, encryption, safeguarding review, and documented incident response. Do not describe this prototype as production-secure.

## Future ChatGPT integration

A Custom GPT Action or ChatGPT app should authenticate the user with OAuth, then call the documented API through a narrow permission-aware gateway. The backend derives allowed student/class scope from the authenticated principal. The OpenAPI starting point is `docs/openapi.yaml`. Tool responses should carry structured facts and provenance; the model turns those facts into age-appropriate explanations and plans.

## Deliberate exclusions

No OpenAI API calls, chatbot UI, real authentication, real pupil data, database server, random demo generation, autonomous grading, or claims of production compliance are part of this prototype.

## Required Git and pull-request workflow

Future coding agents must preserve the repository owner's final approval gate.

1. Inspect the repository, `README.md`, this file, and relevant documentation before editing.
2. Fetch `origin` and begin from the latest `main`. Never implement changes directly on `main`.
3. Create a short, descriptive branch using an appropriate prefix: `feat/`, `fix/`, `docs/`, `test/`, `refactor/`, or `chore/`.
4. Keep the change limited to the requested task and preserve unrelated working behaviour.
5. Never rewrite shared history or use any form of force push.
6. Discover and run all relevant tests, builds, linting, and type checks. Investigate failures rather than weakening or deleting tests.
7. Make clear, reasonably scoped commits and push the working branch to GitHub.
8. Open a pull request targeting `main`. If validation succeeds, make it ready for review. If validation is incomplete or fails for an environmental reason, make it a draft and document the issue.
9. The pull-request description must include:
   - a summary;
   - files or areas changed;
   - implementation decisions;
   - commands run and validation results;
   - manual testing performed;
   - risks or limitations;
   - screenshots or output evidence when relevant.
10. Never merge, approve, enable auto-merge, or delete the working branch on the owner's behalf.
11. Leave the branch and pull request available for the owner to review and merge manually.
12. End every task with the branch name, commit hashes, pull-request URL, and validation status.
