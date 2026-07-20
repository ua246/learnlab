# LearnLab

LearnLab is a polished early prototype of a persistent Year 11 AQA GCSE Science progress platform. Students see evidence-based strengths, gaps, homework and three revision priorities. Teachers see class performance, target gaps, homework completion, topic patterns and intervention flags. Both views use the same API-backed fictional dataset.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production-like run:

```bash
npm run build
npm start
```

## Configuration

The application does not require environment variables for normal localhost use. To access the development server through another hostname or IP address, copy `.env.example` to `.env.local` and set `LEARNLAB_DEV_ORIGIN` to that hostname or IP without a protocol or port. For example:

```env
LEARNLAB_DEV_ORIGIN=192.168.1.20
```

Restart `npm run dev` after changing the value. `.env.local` is intentionally ignored and must not be committed.

## Demo journey

1. Open `/teacher`, keep class `11S/Sc1`, and compare subject cards.
2. Filter to Chemistry and inspect the topic grid and grade gaps.
3. Select Noah Williams or Jacob Green to open an intervention detail panel.
4. Choose **Open in student dashboard** to see the shared record from that pupil's perspective.
5. Switch between fictional students using the selector on `/student`.

## Routes

- `/` — concise product introduction and role entry points
- `/student` — student progress, assessments, mastery, homework and recommendations
- `/teacher` — class metrics, subject filter, topic heatmap, sortable roster and student detail

## API summary

- `GET /api/students`
- `GET /api/students/{studentId}`
- `GET /api/students/{studentId}/progress`
- `POST /api/students/{studentId}/assessment-results`
- `GET /api/classes`
- `GET /api/classes/{classId}`
- `GET /api/classes/{classId}/students`
- `GET /api/classes/{classId}/insights`
- `PATCH /api/homework/{homeworkId}`

Responses use JSON, validated mutations return 400 for invalid input, unknown resources return 404, and unexpected failures return a generic 500 response. See [`docs/openapi.yaml`](docs/openapi.yaml) for the read contract.

## Project structure

```text
data/                  deterministic fictional JSON data
docs/                  architecture and future Action contract
src/app/               pages and server-side API route handlers
src/components/        reusable interface and dashboard components
src/data/              repository abstraction and JSON adapter
src/domain/            strict types and pure mastery calculations
src/services/          dashboard view models and use cases
```

## Data and calculations

`data/seed.json` is the prototype system of record. It contains ten fictional pupils in one class with stable targets, assessments, topic scores and homework. The repository enriches it with deterministic Year 10 Paper 1-led history and separate exam-skill observations, so Year 10 evidence never alters live Year 11 mastery. `ProgressRepository` isolates storage so PostgreSQL can replace JSON later. Mastery and recommendations are deterministic TypeScript calculations; no AI is used.

## Quality commands

```bash
npm run lint
npm test
npm run build
```

## Future ChatGPT integration

The included OpenAPI document is a starting point for a GPT Action or ChatGPT app. The optional [`docs/gpt-action.md`](docs/gpt-action.md) adds a read-only, key-scoped fictional-data demonstration gateway and its separate Action schema. [`docs/local-model.md`](docs/local-model.md) records the validated 6 GB VRAM local-model recommendation for a separate demo server. In production, per-user OAuth identifies the caller and backend permissions derive which student/class records may be accessed. The central database remains authoritative. AI may explain retrieved evidence and generate revision suggestions; it must not invent progress or select an arbitrary student identity. Full boundaries are documented in `AGENTS.md` and `docs/architecture.md`.

[`docs/gpt-science-coach.md`](docs/gpt-science-coach.md) is the ready-to-configure private Custom GPT pack for the LearnLab Science Coach, including its Socratic teaching contract, 25-minute session rhythm, capability settings, conversation starters and profile image. Use [`docs/gpt-science-coach-evaluation.md`](docs/gpt-science-coach-evaluation.md) to validate it only with fictional data. The real-data requirements remain explicitly separate in [`docs/gpt-real-data-roadmap.md`](docs/gpt-real-data-roadmap.md).

[`docs/always-on-tutor.md`](docs/always-on-tutor.md) documents the optional student and teacher dashboard assistants. They use Groq only after a signed fictional session and use Upstash limits before a model call. Their secrets must be configured in Vercel; they are never committed.

## Prototype limitations

There is no real authentication, authorisation, database server, concurrent-write handling, audit trail, external school integration or OpenAI call. JSON mutations persist locally and are intended only for a single-process demonstration. All pupils and results are fictional. The interface and documentation demonstrate the intended direction, not production security or compliance.

## Build Week privacy notice

The public [`/privacy`](/privacy) page is the privacy notice for the time-limited LearnLab Science Coach demonstration. It states that the Action uses fictional, read-only data only and must not be used with real student or school information.
