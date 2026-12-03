# Android Mastery — Product and curriculum specification

## Goal and audience
Vietnamese Android learner with practical Kotlin experience but gaps in reference semantics, scope functions, generics, OOP and lambdas. Initial diagnostic: 51/90 on nine Kotlin questions; not a full Android proficiency assessment. Offer placement test and allow starting at any level. Target independent learning after ChatGPT access ends. No TripMate dependency. Levels are learning milestones, not guaranteed job titles.

## Curriculum map
Each semicolon-separated topic below is a minimum lesson or lesson cluster. Split complex topics into multiple lessons; do not impose a 72-lesson ceiling. Every topic needs substantive coverage, prerequisites and assessment.

### Level 0 — Foundation
Programming logic and control flow; Kotlin types, variables, val/var and mutability; functions and parameters; null safety and smart casts; references and object identity; stack/heap conceptual model and JVM caveats; equality/hashCode; collections and complexity; arrays, stacks, queues, maps, sets; searching/sorting and Big O; debugging and Git basics. Exit: predict code output, explain aliasing, solve basic problems and use Git.

### Level 1 — Fresher / Kotlin Core
Classes, constructors, object/companion; data class and shallow/deep copy; encapsulation, inheritance, abstraction, polymorphism; interfaces vs abstract classes; sealed types and enum; scope functions (receiver and return value); extension resolution; collections map/filter/flatMap/groupBy and sequences; lambdas and higher-order functions; generics, bounds, in/out, star projection; inline/noinline/crossinline/reified; delegation, properties, exceptions, DSL and reflection basics; Java interoperability and platform types; Android project structure, manifest, resources, Activity, Fragment, Context, Intent, lifecycle. Exit: implement and explain a small Kotlin program and Android screen.

### Level 2 — Junior
Coroutines: suspend vs blocking, dispatchers, launch/async, Job, structured concurrency, cancellation, exceptions, supervision, Mutex; Flow: cold/hot, operators, context, buffering, combine/zip, StateFlow, SharedFlow, Channel, lifecycle collection; Android ViewModel, saved state and process death; XML layouts, RecyclerView, ViewBinding, custom views, measure/layout; Compose layout, modifiers, state, remember/rememberSaveable, hoisting, recomposition, effects, navigation, animation, lists, accessibility; HTTP/REST, serialization, Retrofit, OkHttp, errors and timeouts; SQL, Room, relations, transactions, migrations, DataStore and files; MVVM/UDF, basic DI and Hilt. Exit: independent multi-screen app with persistent data, network and error states.

### Level 3 — Middle
SOLID with counterexamples; Clean Architecture boundaries and dependency direction, repository/use case trade-offs; MVC/MVP/MVVM/MVI comparison; design patterns Factory, Builder, Strategy, Observer, Adapter, Decorator, State; manual DI, Hilt/Dagger scopes and components; offline-first source of truth, caching, synchronization, conflicts, Paging; WorkManager, foreground services, alarms and background restrictions; unit/integration/UI tests, fakes vs mocks, coroutine virtual time, Room migration tests; Compose stability, snapshots, CompositionLocal, custom layout, side-effect pitfalls; localization, plurals, accessibility; WebView bridge security, OAuth/PKCE and authentication. Exit: design, implement and test an offline-capable feature with explicit trade-offs.

### Level 4 — Senior
Concurrency races, atomicity, deadlocks, cancellation and backpressure; performance measurement, profiling, startup, jank, ANR, leaks, Baseline Profiles, benchmarking; security threat modeling, Keystore, encryption, TLS, safe logging, exported components, permissions, OWASP mobile principles; Gradle dependency graph, variants, convention plugins, KSP, R8 and keep rules; feature modularization, API/implementation boundaries; CI/CD, signing, release, rollback, staged rollout; production crash reporting, observability, incident response, reliability; accessibility and adaptive layouts at scale. Exit: diagnose performance/security/reliability issues and propose measurable improvements.

### Level 5 — Staff / Tech Lead
Mobile system design: requirements, constraints, architecture alternatives, data consistency, API contracts, pagination, sync, failure recovery, observability, scalability; migration of legacy systems, modularization strategy, build performance; architecture decision records, code review, technical debt, estimation, mentoring, cross-team contracts and rollout planning. Exit: produce a defensible design and migration plan with risks, metrics and alternatives.

### Level 6 — Expert / Architect
Android internals: Zygote, processes, ART, DEX, GC, JIT/AOT, Looper/Handler, Binder/IPC, services/providers/broadcasts, rendering pipeline and frame scheduling; Kotlin compiler/runtime concepts, bytecode and generated coroutine state machines; advanced library/SDK API design, binary/source compatibility, semantic versioning, publishing, dependency isolation; large-scale architecture, plugin boundaries, security and resilience, platform evolution and benchmarking. Exit: explain internals with evidence, design a compatible SDK and defend architecture decisions. Distinguish implementation details from public guarantees.

## Lesson contract (mandatory)
Each lesson has stable ID, level, module, title, prerequisites, duration, learning objectives, definitions, mental model/mechanism, examples with explanation and expected results, when to use/not use, alternatives and trade-offs, common mistakes and corrections, best practices, summary, glossary, official references, exercises, interview questions and quiz. Include diagrams where helpful, using accessible HTML/SVG. Label code snippets that require Android dependencies or are illustrative rather than runnable. State Kotlin/Android/library version assumptions where behavior differs. At least two meaningful examples, two independent exercises (solution hidden initially), three interview questions with model answers, and five distinct objective quiz items per lesson; expand where needed. No arbitrary code execution or AI grading claims. Prefer depth over meeting counts with filler.

## Assessment and review
Placement diagnostic by module; lesson quiz with single/multiple choice, true/false, output prediction and constrained fill-in. Grade deterministic answers; explain each answer and wrong option. For free code/writing use solution and rubric, clearly self-assessed. Save attempts, mistakes, score, timestamps. Default mastery threshold 80%, with critical misconceptions requiring correction. Allow retry with alternate questions; retain attempt history. Review intervals 1,3,7,14,30 days after mastery/review success; wrong answer returns item to first interval. Use local calendar dates consistently and test timezone/day boundaries. Provide due and overdue queue, flashcards, wrong-answer review, module and level exams with coverage across objectives. No claim of certified professional level.

## Product requirements
Dashboard: progress per level/module, recent scores, weak topics, next lesson, due reviews. Roadmap: searchable/filterable curriculum, prerequisites, lesson status, free navigation. Lesson reader: TOC, syntax-highlighted code, copy, bookmark, notes, adjustable readable layout. Practice: hidden solutions and rubric. Quiz and exam: feedback, retry, history. Review: spaced repetition and flashcards. Interview bank: filter by level/topic. Developer Handbook: searchable best practices, anti-patterns, trade-offs, debugging, performance, security, code-review checklist and cheat sheets. Settings: light/dark/system theme, backup/restore, reset with confirmation. Responsive keyboard-accessible interface; visible focus, contrast, semantic headings, screen-reader labels. Vietnamese UI with technical English terms.

## Architecture and deployment
Static React/TypeScript/Vite/Tailwind; feature modules for curriculum, lesson, assessment, review, progress, handbook, settings. Store curriculum as typed JSON/TS data with schema validation; lazy-load by module where useful. IndexedDB for progress/notes/bookmarks/attempts/reviews; versioned migration and JSON backup. PWA manifest, icons, service worker, offline cache for all published lessons (explicit offline download/status if needed), safe update flow. No external fonts/CDN required for core offline use. GitHub Pages base path support, GitHub Actions build/test/deploy workflow, README for npm install, dev, build, preview and Pages setup. Progress is per browser/device, not automatically synchronized. Offline availability requires initial download; storage may be cleared by browser.

## Acceptance and milestones
1. Inventory, architecture, schema, TASKS.md and design system.
2. Complete vertical slice: one substantive lesson, quiz, progress, review, backup and offline behavior.
3. Publish Level 0–1 content first, prioritizing reference/copy/scope/OOP/generics/lambda gaps. Validate all lesson contracts.
4. Publish Levels 2–3, then 4–6 in batches with exercises and assessments.
5. Complete handbook, interview bank, placement and level exams.
6. QA: schema/answer-key checks, lint/typecheck/build, grading tests, review date tests, persistence and migration tests, responsive and accessibility checks, offline reload and Pages subpath smoke test. Document actual results, known limitations, incomplete coverage and deployment instructions.

A release is complete only when every listed curriculum topic has substantive published coverage and the acceptance checks pass. A partial release must identify exactly what remains. Do not fabricate verification. English curriculum is intentionally deferred; use extensible track IDs but do not build empty English screens in this phase.
