# Custom GPT Action demo

This is a **read-only fictional-data hackathon demonstration**, not production authentication. The gateway deliberately exposes only two tools:

- `getMyStudentProgress(studentKey, studentId)` returns one student's own calculated record.
- `getMyTeacherClassInsights(teacherKey, classId)` returns only the classes granted to that teacher key.

The server hashes the supplied key and checks its bound ID before calling the existing services. A model cannot broaden scope by changing an ID: mismatches receive `403`. The older `/api/students` and `/api/classes` routes are not part of this Action schema.

## Configure a demo key

1. Run `node scripts/generate-action-key.mjs` locally. Give the printed raw key to the single fictional demo user; it is shown only once.
2. Put the printed hash—not the raw key—in `.env.local` as `LEARNLAB_ACTION_ACCESS_GRANTS`. Bind a student grant to `studentId` or a teacher grant to the permitted `classIds`.
3. Start the app on a public HTTPS domain. `localhost`, a private LAN address, and a placeholder URL will not work in a Custom GPT Action.
4. Use `https://learnlabgpt.usairam.co.uk` in `docs/openapi-actions.yaml`. This is the deployed demo origin.

## Configure the Custom GPT

In the GPT editor, leave **Apps** disabled and create a new **Action**. Select **None** for the Action authentication option: this is intentional because the GPT must pass each person's one-time demo key in the POST body; the LearnLab server performs the actual per-key authorization. Import the edited `docs/openapi-actions.yaml`, then test both tools in Preview.

Use these GPT instructions:

```text
LearnLab uses factual records returned by its Actions. Before calling an Action, ask whether the person is a student or teacher, then ask for the matching opaque access key and their student ID or class ID. Call only the matching tool. Never repeat, quote, store, or reveal an access key. Never try another ID after a 401 or 403 response; explain that the key is not authorised for that record. Treat Action responses as the source of truth, distinguish facts from revision suggestions, and say when the record has insufficient evidence. Do not invent grades, homework, submission status, identity, or permissions.

To save a study update, first show the student a short structured draft: subject, topic, what they practised, one misconception, evidence of understanding, a next step, confidence and whether they completed the session. Call `saveMyConfirmedStudyUpdate` only after the student explicitly confirms that draft. The Action stores a revision-history fact only; it cannot alter grades, mastery, targets, homework or teacher notes.
```

For the full LearnLab Science Coach configuration, conversation starters, knowledge boundaries and evaluation rubric, use [`gpt-science-coach.md`](gpt-science-coach.md).

## Important limitation and production path

Typing a key into a GPT does **not** make it a secret from ChatGPT; it avoids uploading the student record in the initial message, but the Action response is still processed by ChatGPT. This is appropriate only for the fictional Build Week demo. For real pupils, use OAuth with a consented user session, derive all permitted student/class scope server-side, log access, and meet the safeguarding, retention, and privacy requirements documented in `AGENTS.md`.
