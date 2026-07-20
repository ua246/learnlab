# Architecture

## Overview

LearnLab is a single Next.js application with three explicit layers:

```text
Browser dashboards
      ↓ JSON over /api
Next.js route handlers
      ↓ service calls
Domain calculations + repository interface
      ↓
data/seed.json (replaceable with PostgreSQL)
```

The UI never imports seed data. Route handlers translate HTTP into service calls and consistent responses. Services assemble dashboard view models and apply deterministic domain logic. `ProgressRepository` is the persistence seam: a database implementation can replace `JsonProgressRepository` without rewriting components.

## Domain model

Users carry a role and connect to student or teacher profiles. Classes and memberships model enrolment. Subjects own specification topics. Targets are per student and subject. Assessments own dated topic-linked results; homework is separated from per-student assignment status. Topic mastery is derived at read time, making assessment evidence the durable fact.

The fictional dataset also carries a separate Year 10 academic record for each learner. It contains Paper 1-led subject assessments, a small early-Paper-2 element, and structured exam-skill observations. These records are intentionally separate from live Year 11 mastery calculations. Services calculate a factual Year 10-to-Year 11 comparison and provide only the relevant subject history to a subject teacher or tutor context.

Mastery gives recent evidence more weight, returns 0–100, and maps to Secure (70+), Developing (45–69), or Needs attention (below 45). Estimated grades use fixed prototype boundaries. Recommendations rank low mastery, with an additional priority weight when a topic appears in incomplete homework.

## API and client data flow

The student dashboard first retrieves the available fictional students, then loads `/api/students/{id}/progress`. The teacher dashboard retrieves classes and `/api/classes/{id}/insights`; selecting a row retrieves that same student progress resource. This demonstrates a shared source of truth across roles.

Writes are deliberately narrow. Assessment results require a known assessment, a 0–100 score, and valid topic scores. Homework updates require a known student assignment and enumerated status. The JSON repository writes a temporary file and renames it to avoid partial file contents.

## Production evolution

Replace the repository implementation with a relational adapter and transactions. Add an identity and authorisation middleware before services, deriving record scope from OAuth/session claims. Introduce immutable audit events for sensitive access and mutations. Add schema migrations, concurrency controls, observability, backups, encryption and school-specific retention policy.

A future GPT Action or ChatGPT app uses the API contract in `openapi.yaml`. OAuth identifies the user; the API resolves allowed resources. A model can explain, compare and propose revision activities from returned facts, but cannot assert grades, submission status or identity not present in the response.

For Build Week, `docs/gpt-action.md` and `docs/openapi-actions.yaml` describe a small, read-only Action gateway for fictional data. It accepts an opaque user-held key in each POST body, hashes it server-side, and permits only the student or class explicitly bound to that key. This makes an arbitrary ID supplied by a model insufficient for access. It is an inspectable demo boundary, not a replacement for OAuth, real identity, audit logging, or safeguarding controls.

## Security and privacy boundary

This hackathon build is fictional and unauthenticated. It is not a production security model. A real system must ensure students see only themselves, subject teachers see assigned classes/subjects, form tutors receive approved summaries, and administrators control enrolment. It also needs consent, safeguarding review, audit logs, deletion workflows, retention limits and data minimisation. The model and arbitrary client IDs are never authorisation sources.
