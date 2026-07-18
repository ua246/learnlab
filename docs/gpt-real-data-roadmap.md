# Real-data pilot roadmap

The present Custom GPT Action is a fictional, read-only demonstration. Do not use it with real pupil data.

## Before any pilot

1. Replace raw demo keys with consented OAuth or server sessions; derive student/class scope from the authenticated backend principal.
2. Store the minimum required data in a central database, encrypt it in transit and at rest, and retain an immutable access audit trail.
3. Obtain safeguarding, data-protection, retention/deletion, incident-response and school approval appropriate to the deployment.
4. Publish a privacy policy before any public GPT link or GPT Store release.

## Student-controlled study profile

Collect only what the student actively chooses to provide: preferred session duration, available days, upcoming assessments, confidence ratings, motivation preferences and optional accommodations. Do not infer sensitive traits from performance.

## Plan proposals

Add a dedicated, audited API later for study-plan proposals. The tutor may draft a plan, but it must display the proposed change and receive explicit student confirmation before anything is stored or changed. The model must never silently alter homework, targets, deadlines or teacher data.

## Role boundaries

Students see their own approved record only. Teachers receive only authorised class/subject information. Do not expose peer comparisons, hidden intervention labels, teacher-only notes or safeguarding material through the student tutor.
