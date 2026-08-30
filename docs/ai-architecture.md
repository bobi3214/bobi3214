# AI architecture

```text
                    ┌─ Recommendation engine
Atithi data ────────┼─ Compatibility engine
                    ├─ Deterministic trip planner
                    └─ Review intelligence
```

```text
Request → Auth.js session → Zod → service → bounded Prisma context
        → deterministic algorithm → safe DTO → TanStack Query/server UI
```

The recommendation and compatibility routes never accept another user's ID. Public review analysis uses public projections. The planner requires a verified active user, rate limits requests, validates dates and IDs, and saves atomically. Algorithms are pure where practical and Prisma remains in server-only services.

Algorithmic recommendations are distinct from generative AI: Phase 16 has no external model, prompt, key, or generated database fact. If an optional provider is added, failure must preserve deterministic behavior. A possible future deployment is Next.js → internal AI API → isolated FastAPI/scikit-learn service, but no Python service is justified today.
