# AGENTS.md — Android Mastery

## Mission
Build a Vietnamese self-study Android website from Foundation to Expert. Prioritize accurate, substantive curriculum over decorative UI. No AI API, backend or paid dependency. English learning is out of scope for this phase; keep architecture extensible.

## Working rules
- Read ANDROID_SPEC.md before coding. Inspect existing files; preserve unrelated work.
- Create TASKS.md with milestones, acceptance criteria, status and remaining gaps. Update after each milestone; never claim unfinished work is complete.
- Use React, TypeScript, Vite, Tailwind, IndexedDB (or justified equivalent), static GitHub Pages deployment and PWA. Use relative/base-aware asset URLs and hash routing or equivalent static-host-safe navigation.
- Separate curriculum data, assessment engine, persistence and UI. Validate content schema, unique IDs, prerequisites and answer keys at build time.
- Vietnamese explanations, English technical terms. Explain why, when, when not, alternatives, limitations, version assumptions. Never fabricate API behavior or citations. Verify against official Kotlin/Android documentation when available; mark unverified/version-sensitive claims.
- Every published lesson must meet the content standard in ANDROID_SPEC.md. No placeholders, generic repeated filler, fake scores or fake tests. Unwritten lessons must be visibly unavailable, not marked complete.
- Exercises are independent, not TripMate. Provide reproducible code, expected output, solution and rubric. Do not claim arbitrary Kotlin code can be graded offline.
- Keep user progress local; no telemetry or secrets. Backup/restore with schema validation. Handle storage failures and browser limitations.
- Run lint, typecheck, unit tests and production build. Test navigation, offline reload, grading, review dates and backup/restore. Record actual results and limitations.
- Work incrementally: foundation and one complete vertical slice first, then curriculum batches, then final QA. Do not stop at a scaffold and call it finished. If context is limited, save a handoff in TASKS.md and continue in another session.
- Do not deploy publicly, push commits or overwrite user files without authorization. Provide README with local run and GitHub Pages instructions.
