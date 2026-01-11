# Stage Breakdown: Compass Learning

**Version**: 0.1.0
**Created by**: Project Planner

## Overview

This document breaks the Compass Learning POC into 6 implementable stages. Each stage is designed to be:
- Completable in a single AI session
- Testable independently
- Clearly bounded with defined inputs/outputs

## Stage Summary

| Stage | Name | Complexity | Dependencies | Parallel? |
|-------|------|------------|--------------|-----------|
| 1 | Project Foundation | Simple | None | No (first) |
| 2 | AI Provider Layer | Medium | Stage 1 | Yes (with 3, 5) |
| 3 | Content Extraction | Simple | Stage 1 | Yes (with 2, 5) |
| 4 | Backend API Routes | Medium | Stages 2, 3 | No |
| 5 | Frontend Stores & Setup | Medium | Stage 1 | Yes (with 2, 3) |
| 6 | Learning Interface | Medium | Stages 4, 5 | No (final) |

## Dependency Graph

```
Stage 1: Project Foundation
    │
    ├──────────────────┬──────────────────┐
    ▼                  ▼                  ▼
Stage 2:           Stage 3:          Stage 5:
AI Provider        Content           Frontend Stores
Layer              Extraction        & Setup
    │                  │                  │
    └────────┬─────────┘                  │
             ▼                            │
         Stage 4:                         │
         Backend API ─────────────────────┤
         Routes                           │
             │                            │
             └────────────┬───────────────┘
                          ▼
                      Stage 6:
                      Learning
                      Interface
```

## Parallelization Opportunities

**After Stage 1 completes**, these can run in parallel:
- Stage 2 (AI Provider Layer)
- Stage 3 (Content Extraction)
- Stage 5 (Frontend Stores & Setup)

**Sequential requirements:**
- Stage 4 must wait for Stages 2 AND 3
- Stage 6 must wait for Stages 4 AND 5

---

## Stage 1: Project Foundation

### Objective
Create the SvelteKit project scaffold with all configuration, shared types, and project structure.

### What Gets Built
- SvelteKit project initialization
- TypeScript configuration (strict mode)
- Tailwind CSS setup
- ESLint + Prettier configuration
- Shared TypeScript types (`$lib/types/index.ts`)
- Environment setup (`.env.example`)
- Basic route structure (empty pages)
- README with setup instructions

### Complexity
**Simple** — Standard project scaffolding, no business logic.

### Dependencies
- **Requires**: Nothing (first stage)
- **Blocks**: All other stages

### Provides to Future Stages
- Working SvelteKit dev environment
- All shared TypeScript types
- Configured build tooling
- Project structure to build into

### Files Created
```
compass-learning/
├── src/
│   ├── routes/
│   │   ├── +page.svelte          (placeholder)
│   │   ├── +layout.svelte
│   │   └── learn/
│   │       └── +page.svelte      (placeholder)
│   ├── lib/
│   │   └── types/
│   │       └── index.ts          (all shared types)
│   └── app.html
├── static/
├── .env.example
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
├── eslint.config.js
├── .prettierrc
└── README.md
```

### Exit Criteria
- `npm run dev` starts the dev server
- `npm run build` completes without errors
- `npm run lint` passes
- TypeScript types compile correctly

---

## Stage 2: AI Provider Layer

### Objective
Build the AI provider abstraction that supports both OpenAI and Anthropic, including the system prompt.

### What Gets Built
- Provider interface (`provider.ts`)
- OpenAI implementation (`openai.ts`)
- Anthropic implementation (`anthropic.ts`)
- AI-specific types (`types.ts`)
- Provider factory (selects based on env var)
- System prompt (`prompts/companion.md`)
- Unit tests for provider abstraction

### Complexity
**Medium** — Multiple implementations, tool use for structured output.

### Dependencies
- **Requires**: Stage 1 (types, project structure)
- **Blocks**: Stage 4 (API routes need this)

### Provides to Future Stages
- `createProvider()` factory function
- `AIProvider` interface with `chat()` method
- Structured `AIResponse` output (explanation, checkIn, options)

### Files Created/Modified
```
src/lib/ai/
├── provider.ts        # Interface + factory
├── openai.ts          # OpenAI implementation
├── anthropic.ts       # Anthropic implementation
├── types.ts           # AI-specific types
├── provider.test.ts   # Tests
└── prompts/
    └── companion.md   # System prompt
```

### Exit Criteria
- Provider factory returns correct implementation based on `AI_PROVIDER` env
- OpenAI implementation makes successful API call (manual test)
- Anthropic implementation makes successful API call (manual test)
- Both return structured `AIResponse` via tool use
- Unit tests pass

---

## Stage 3: Content Extraction

### Objective
Build the URL content extraction service using Mozilla Readability.

### What Gets Built
- Content extractor module (`extractor.ts`)
- URL fetching with error handling
- HTML to readable content conversion
- Content sanitization
- Unit tests

### Complexity
**Simple** — Single focused responsibility, well-documented libraries.

### Dependencies
- **Requires**: Stage 1 (types, project structure)
- **Blocks**: Stage 4 (fetch-url API needs this)

### Provides to Future Stages
- `extractContent(url: string)` function
- Returns `ExtractedContent` (title, content, excerpt)

### Files Created/Modified
```
src/lib/content/
├── extractor.ts       # Main extraction logic
└── extractor.test.ts  # Tests
```

### Exit Criteria
- Can fetch and extract content from a test URL
- Handles common error cases (404, timeout, invalid HTML)
- Returns structured `ExtractedContent`
- Unit tests pass

---

## Stage 4: Backend API Routes

### Objective
Build the SvelteKit API endpoints for chat and URL fetching.

### What Gets Built
- `POST /api/chat` endpoint
- `POST /api/fetch-url` endpoint
- Request validation
- Error handling with structured responses
- Logging per standards

### Complexity
**Medium** — Integration of previous stages, request/response handling.

### Dependencies
- **Requires**: Stage 2 (AI provider), Stage 3 (content extraction)
- **Blocks**: Stage 6 (frontend needs working APIs)

### Provides to Future Stages
- Working `/api/chat` endpoint
- Working `/api/fetch-url` endpoint
- Consistent error response format

### Files Created/Modified
```
src/routes/api/
├── chat/
│   └── +server.ts
└── fetch-url/
    └── +server.ts
```

### Exit Criteria
- `/api/chat` accepts profile, history, topic, userChoice and returns AIResponse
- `/api/fetch-url` accepts URL and returns ExtractedContent
- Both return structured errors on failure
- Can test with curl/Postman

### Testing Checkpoint
**Recommend invoking Project Tester after Stage 4** to verify:
- AI provider integration works end-to-end
- Content extraction works with real URLs
- Error handling behaves correctly

---

## Stage 5: Frontend Stores & Setup Flow

### Objective
Build the Svelte stores for state management and the initial setup flow UI.

### What Gets Built
- Learner profile store (`learner.ts`)
- Conversation history store (`conversation.ts`)
- Landing page with setup flow
- SetupForm component (anchor collection)
- TopicInput component
- Navigation to learning interface

### Complexity
**Medium** — Multiple components, store logic, form validation.

### Dependencies
- **Requires**: Stage 1 (types, Tailwind)
- **Blocks**: Stage 6 (learning interface needs stores and setup)

### Provides to Future Stages
- `learnerStore` with profile data
- `conversationStore` with history management
- Working setup flow that populates stores
- Navigation to `/learn` with populated profile

### Files Created/Modified
```
src/lib/
├── stores/
│   ├── learner.ts
│   └── conversation.ts
└── components/
    ├── SetupForm.svelte
    └── TopicInput.svelte

src/routes/
├── +page.svelte        # Landing + setup flow
└── +layout.svelte      # Root layout
```

### Exit Criteria
- User can enter 3+ anchors
- User can enter reading level
- User can select topic
- Profile persists in store
- Navigation to `/learn` works
- Form validates required fields

---

## Stage 6: Learning Interface

### Objective
Build the main learning interface where users interact with the AI companion.

### What Gets Built
- ChatMessage component
- OptionButtons component
- Main learning page (`/learn`)
- API integration (calls `/api/chat`)
- Loading states
- Error display
- Check-in rendering
- Conversation history display

### Complexity
**Medium** — Main UI, API integration, state management.

### Dependencies
- **Requires**: Stage 4 (API routes), Stage 5 (stores, setup flow)
- **Blocks**: Nothing (final stage)

### Provides
- Complete, working POC application

### Files Created/Modified
```
src/lib/components/
├── ChatMessage.svelte
└── OptionButtons.svelte

src/routes/learn/
└── +page.svelte
```

### Exit Criteria
- Displays conversation history
- Shows AI explanations with markdown rendering
- Renders clickable option buttons
- Shows check-in prompts when present
- Calls `/api/chat` on option click
- Shows loading state during API calls
- Displays errors gracefully
- Conversation flows naturally

### Testing Checkpoint
**Recommend invoking Project Tester after Stage 6** for full integration test:
- Complete user journey from setup to learning
- Multiple conversation turns
- Different option types (go deeper, use anchor, etc.)
- Error recovery
- URL content ingestion flow

---

## Testing Checkpoints Summary

| After Stage | Test Focus |
|-------------|------------|
| Stage 4 | Backend integration: AI providers work, content extraction works, APIs return correct formats |
| Stage 6 | Full integration: End-to-end user journey, UI/UX flows, error handling |

---

## Git Branching Strategy

| Stage | Branch Name |
|-------|-------------|
| 1 | `stage-1-foundation` |
| 2 | `stage-2-ai-provider` |
| 3 | `stage-3-content-extraction` |
| 4 | `stage-4-api-routes` |
| 5 | `stage-5-frontend-setup` |
| 6 | `stage-6-learning-interface` |

### Merge Order
1. Stage 1 → main (first)
2. Stages 2, 3, 5 → main (any order, independent)
3. Stage 4 → main (after 2 and 3 merged)
4. Stage 6 → main (after 4 and 5 merged)

---

## Database Migrations

**None required.** This POC uses no database — all state is in-memory browser stores.

---

## Next Steps

1. Review this breakdown with Vision Lead
2. Create interface contracts (see `docs/contracts/`)
3. Generate Stage Manager prompts for each stage
