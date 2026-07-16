# Contributing to LearnLab

Thank you for contributing. Keep each change focused and use a branch-and-pull-request workflow so the repository owner retains final approval.

## Workflow

1. Fetch the latest `main`; do not commit changes directly to it.
2. Create a concise branch such as `feat/topic-detail`, `fix/progress-loading`, `docs/api-guide`, or `chore/dependency-update`.
3. Make only the changes needed for the task and preserve unrelated behaviour.
4. Run the relevant project checks:

   ```bash
   npm run lint
   npm test
   npm run build
   ```

5. Commit with a clear message and push your branch.
6. Open a pull request into `main` describing the change, important decisions, checks run, manual testing, and known risks or limitations. Include screenshots when the interface changes.
7. Use a draft pull request when validation is incomplete or failing for an environmental reason; otherwise mark it ready for review.
8. Do not force push shared history, enable auto-merge, or merge the pull request yourself. Leave final review and merge approval to the repository owner.
