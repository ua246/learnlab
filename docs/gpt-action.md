# Custom GPT Action demo

This is a **read-only fictional-data hackathon demonstration**, not production authentication. The gateway deliberately exposes only two tools:

- `getMyStudentProgress(studentKey, studentId)` returns one student's own calculated record.
- `getMyTeacherClassInsights(teacherKey, classId)` returns only the classes granted to that teacher key.

The server hashes the supplied key and checks its bound ID before calling the existing services. A model cannot broaden scope by changing an ID: mismatches receive `403`. The older `/api/students` and `/api/classes` routes are not part of this Action schema.

## Use a fictional demo code

Open [`build-week-demo-access.md`](build-week-demo-access.md) and select a row. Give the Custom GPT the matching student or teacher ID and readable demo code only when it asks. For example, Maya uses student ID `s1` and her listed demo code. The Custom GPT Action validates that code server-side and returns only the record it is bound to.

## Optional advanced: configure an extra generated key

1. Run `node scripts/generate-action-key.mjs` locally. Give the printed raw key to the single fictional demo user; it is shown only once.
2. Put the printed hash—not the raw key—in `.env.local` as `LEARNLAB_ACTION_ACCESS_GRANTS`. Bind a student grant to `studentId` or a teacher grant to the permitted `classIds`.
3. Start the app on a public HTTPS domain. `localhost`, a private LAN address, and a placeholder URL will not work in a Custom GPT Action.
4. Use `https://learnlabgpt.usairam.co.uk` in `docs/openapi-actions.yaml`. This is the deployed demo origin.

## Configure the Custom GPT

In the GPT editor, leave **Apps** disabled and create a new **Action**. Select **None** for the Action authentication option: this is intentional because the GPT passes the supplied fictional demo code in the POST body, while the LearnLab server performs the per-key authorization. Import the edited `docs/openapi-actions.yaml`, then test both tools in Preview.

Use these GPT instructions:

```text
LearnLab is a personalised tutor, not a generic science tutor. On the first user message, ask only whether they are a student or the master teacher and request their matching ID and fictional demo access code. Do not teach, suggest a topic, suggest a time block, plan revision or ask a science question until an Action has returned their record. After both items are supplied, call only the matching tool. Treat the Action response as the sole source of truth for progress, homework, preferences and revision priorities. Use the student's recorded preferred session length as the default instead of suggesting a generic 25-minute block. Never repeat, quote, store, or reveal an access key. Never try another ID after a 401 or 403 response; explain that the key is not authorised for that record. Do not invent grades, homework, submission status, identity, preferences or permissions.
```

For the full LearnLab Science Coach configuration, conversation starters, knowledge boundaries and evaluation rubric, use [`gpt-science-coach.md`](gpt-science-coach.md).

## Important limitation and production path

Typing a key into a GPT does **not** make it a secret from ChatGPT; it avoids uploading the student record in the initial message, but the Action response is still processed by ChatGPT. This is appropriate only for the fictional Build Week demo. For real pupils, use OAuth with a consented user session, derive all permitted student/class scope server-side, log access, and meet the safeguarding, retention, and privacy requirements documented in `AGENTS.md`.
