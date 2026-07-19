# Always-on fictional LearnLab science tutor

The student dashboard includes a server-side Groq tutor for the fictional Build Week demonstration. It is intentionally separate from the Custom GPT Action: the dashboard route derives the student from the signed demo cookie and sends a narrow, server-built learning context to Groq.

## Configure before production deployment

In **Vercel → LearnLab → Settings → Environment Variables**, add these variables for Production, Preview and Development as appropriate:

| Variable | Where it comes from |
| --- | --- |
| `GROQ_API_KEY` | A Groq API key with access to `qwen/qwen3-32b` |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST database connection URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |
| `TUTOR_SESSION_SECRET` | A new random 32-byte secret, for example the command in `.env.example` |

Never commit or paste these values into the GPT, browser, repository, issue tracker or chat transcript. The tutor returns a safe unavailable message until the configuration exists; it does not fall back to an unmetered model call.

## Behaviour and boundaries

- Model: `qwen/qwen3-32b` through Groq's OpenAI-compatible API.
- The tutor is available only after a signed fictional **student** login. It rejects teacher sessions and ignores any student ID supplied by the browser.
- The server retrieves the matching deterministic LearnLab record. The browser sends only the current message, a compact local transcript summary and the most recent 12 turns.
- Server context deliberately excludes student IDs, target/estimated grades and teacher coaching notes. It includes only the learning preferences, Paper 1/2 mastery evidence and outstanding-work facts needed for tutoring.
- Replies are capped at 650 tokens. Upstash enforces 120 replies per fictional learner per UTC day and 750 total replies per UTC day before Groq is called.
- The dashboard shows that this is fictional data, that messages are processed by Groq, and that service availability is quota-based. Do not enter real pupil or school data.

## Manual verification

1. Set the four Vercel variables, deploy this branch, and open the preview while the laptop is off.
2. Log in with a fictional student code from [`build-week-demo-access.md`](build-week-demo-access.md).
3. Open the **LearnLab Science Tutor** panel and ask about a Biology, Chemistry or Physics Higher-tier topic.
4. Confirm the response references relevant Paper 1/2 evidence, asks one question at a time and does not expose a teacher note or secret.
5. Repeat using the master-teacher login: the tutor route must deny access.
6. Use the route repeatedly in a controlled test or temporarily lower the test limit to confirm that the daily-limit message appears before the provider is called.

This is a free-tier, fictional judging demo—not an unlimited or production service. Groq, Upstash and Vercel limits can change and must be checked in their own consoles before a public event.
