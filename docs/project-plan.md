# Project Plan: Compass Learning

**Version**: 0.1.0

## Vision

A click-based AI learning companion that adapts to how you think, uses what you already know to teach what you don't, and removes the shame and social cost from learning. Designed primarily for ADHD learners who struggle with traditional linear learning and the blank-prompt intimidation of typical AI tools.

## Features

### Core (v1 POC)

1. **Learner Profile Setup**
   - Collect 3+ anchor interests (things the learner knows well)
   - Capture reading level / age as free text
   - Select topic to learn

2. **Click-Based Learning Interface**
   - AI presents explanations with structured options
   - User selects from options rather than typing
   - Options include: go deeper, zoom out, see example, different angle, connect to anchor, etc.

3. **Anchor-Based Analogies**
   - AI uses learner's stated interests to create relevant analogies
   - Anchors persist throughout the session

4. **Prerequisite Probing**
   - When topics require foundational knowledge, AI presents the answer and asks if learner wants to explore it
   - No gatekeeping—learner chooses their path

5. **Check-In System**
   - Regular "Are you following?" prompts
   - Immediate alternative paths offered if learner is lost

6. **URL Content Ingestion**
   - Fetch and extract content from URLs
   - AI structures external content into learnable chunks

7. **Multi-Model Support**
   - OpenAI and Anthropic providers
   - Developer config toggle to switch between them

## Tech Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Framework | SvelteKit | Single deployable unit, minimal boilerplate, handles frontend + API |
| Language | TypeScript | Type safety, better DX |
| Styling | Tailwind CSS | Rapid prototyping, utility-first |
| AI (OpenAI) | openai SDK | Official SDK |
| AI (Anthropic) | @anthropic-ai/sdk | Official SDK |
| Content Extraction | @mozilla/readability + jsdom | Battle-tested article extraction |
| Runtime | Node.js 20+ | SvelteKit default |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                     Browser                          │
│  ┌───────────────────────────────────────────────┐  │
│  │             SvelteKit Frontend                 │  │
│  │                                               │  │
│  │  ┌─────────────┐  ┌────────────────────────┐ │  │
│  │  │   Setup     │  │   Learning Interface   │ │  │
│  │  │   Flow      │→ │   (click-based)        │ │  │
│  │  └─────────────┘  └────────────────────────┘ │  │
│  │                                               │  │
│  │  State (in-memory Svelte stores):            │  │
│  │  - Learner profile (anchors, reading level)  │  │
│  │  - Conversation history (sliding window)     │  │
│  │  - Current topic                             │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│               SvelteKit API Routes                   │
│                                                     │
│  POST /api/chat                                     │
│  ├── Receives: anchors, history, user choice       │
│  ├── Builds prompt with system instructions        │
│  ├── Calls AI provider (tool use for structure)    │
│  └── Returns: { explanation, checkIn, options[] }  │
│                                                     │
│  POST /api/fetch-url                               │
│  ├── Receives: URL                                 │
│  ├── Fetches and extracts with Readability        │
│  └── Returns: { title, content, excerpt }          │
│                                                     │
│  ┌───────────────────────────────────────────────┐  │
│  │          AI Provider Abstraction              │  │
│  │                                               │  │
│  │  provider.ts — common interface               │  │
│  │  openai.ts   — OpenAI implementation          │  │
│  │  anthropic.ts — Anthropic implementation      │  │
│  │                                               │  │
│  │  Selection via: AI_PROVIDER env var           │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### Data Flow (Single Learning Turn)

1. User clicks an option button (e.g., "Go deeper")
2. Frontend sends to `/api/chat`:
   ```json
   {
     "profile": { "anchors": [...], "readingLevel": "..." },
     "history": [...last 10-15 turns...],
     "topic": "...",
     "userChoice": { "id": "...", "intent": "go_deeper" }
   }
   ```
3. Backend constructs prompt with system instructions + context
4. AI returns structured response via tool use:
   ```json
   {
     "explanation": "...",
     "checkIn": "Are you following, or should we try a different angle?",
     "options": [
       { "id": "1", "label": "Go deeper", "intent": "go_deeper" },
       { "id": "2", "label": "Different angle", "intent": "different_angle" },
       { "id": "3", "label": "Connect to [anchor]", "intent": "use_anchor" }
     ]
   }
   ```
5. Frontend renders explanation + options as buttons
6. Repeat

## Project Structure

```
compass-learning/
├── src/
│   ├── routes/
│   │   ├── +page.svelte              # Landing / setup flow
│   │   ├── +layout.svelte            # Root layout
│   │   ├── learn/
│   │   │   └── +page.svelte          # Main learning interface
│   │   └── api/
│   │       ├── chat/
│   │       │   └── +server.ts        # AI conversation endpoint
│   │       └── fetch-url/
│   │           └── +server.ts        # Content ingestion endpoint
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── provider.ts           # Provider abstraction & factory
│   │   │   ├── openai.ts             # OpenAI implementation
│   │   │   ├── anthropic.ts          # Anthropic implementation
│   │   │   ├── types.ts              # AI-related types
│   │   │   └── prompts/
│   │   │       └── companion.md      # System prompt (loaded at runtime)
│   │   ├── content/
│   │   │   └── extractor.ts          # URL content extraction
│   │   ├── stores/
│   │   │   ├── learner.ts            # Learner profile store
│   │   │   └── conversation.ts       # Conversation history store
│   │   ├── components/
│   │   │   ├── SetupForm.svelte      # Anchor/profile collection
│   │   │   ├── ChatMessage.svelte    # Single message display
│   │   │   ├── OptionButtons.svelte  # Click options
│   │   │   └── TopicInput.svelte     # Topic selection
│   │   └── types/
│   │       └── index.ts              # Shared TypeScript types
│   └── app.html                      # HTML template
├── static/
│   └── favicon.png
├── docs/
│   ├── project-plan.md               # This file
│   └── deploy-instruct.md            # Deployment instructions
├── .env.example                      # Environment template
├── .env                              # Local environment (git-ignored)
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Data Models

```typescript
// Learner Profile
interface LearnerProfile {
  anchors: string[];        // Min 3, things learner knows well
  readingLevel: string;     // Free text (e.g., "8th grade", "adult professional")
  currentTopic: string;     // What they're learning this session
}

// Conversation
interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
  options?: Option[];       // Only for assistant turns
  userChoice?: UserChoice;  // Only for user turns
}

interface Option {
  id: string;
  label: string;            // Display text for button
  intent: OptionIntent;     // Semantic meaning
}

type OptionIntent =
  | 'go_deeper'
  | 'zoom_out'
  | 'example'
  | 'different_angle'
  | 'use_anchor'
  | 'explore_prerequisite'
  | 'continue'
  | 'start_over';

interface UserChoice {
  optionId: string;
  label: string;
  intent: OptionIntent;
}

// AI Response (structured via tool use)
interface AIResponse {
  explanation: string;
  checkIn?: string;         // Optional check-in question
  options: Option[];        // Always 2-5 options
}

// URL Content
interface ExtractedContent {
  url: string;
  title: string;
  content: string;          // Main article text
  excerpt: string;          // Short summary
}
```

## External Integrations

| Service | Purpose | Notes |
|---------|---------|-------|
| OpenAI API | AI responses | GPT-4 recommended, configurable |
| Anthropic API | AI responses | Claude 3.5 Sonnet recommended, configurable |
| External URLs | Content ingestion | Server-side fetch, no auth required |

## Deployment Target

**Platform**: Render (Web Service)
**Type**: Single Node.js service running SvelteKit
**Details**: See `deploy-instruct.md`

## Standards

### Logging

- **Format**: `[LEVEL] [timestamp] [component] message`
- **Levels**: `error`, `warn`, `info`, `debug`
- **Location**: Console (stdout/stderr) — Render captures automatically
- **What to log**:
  - `error`: API failures, unhandled exceptions
  - `warn`: Fallback behavior triggered, rate limits approached
  - `info`: Request received, AI provider used, response time
  - `debug`: Full prompts (dev only), detailed flow

```typescript
// Example
console.info(`[INFO] [${new Date().toISOString()}] [ai] Using provider: openai`);
console.error(`[ERROR] [${new Date().toISOString()}] [chat] AI request failed:`, error);
```

### Error Handling

- **API routes**: Try/catch at handler level, return structured errors
- **Client**: Display user-friendly messages, never raw errors
- **Error response format**:
  ```json
  {
    "error": true,
    "message": "Something went wrong. Please try again.",
    "code": "AI_PROVIDER_ERROR"
  }
  ```
- **Error codes**: `AI_PROVIDER_ERROR`, `CONTENT_FETCH_ERROR`, `VALIDATION_ERROR`, `UNKNOWN_ERROR`

### Authentication

**None for POC**. No user accounts, no sessions. All state is in-browser and ephemeral.

### Code Style

- **TypeScript**: Strict mode enabled
- **Linting**: ESLint with Svelte plugin
- **Formatting**: Prettier (default config)
- **Naming**:
  - Files: `kebab-case.ts`, `PascalCase.svelte`
  - Variables/functions: `camelCase`
  - Types/interfaces: `PascalCase`
  - Constants: `SCREAMING_SNAKE_CASE`
- **Imports**: Prefer `$lib/` alias for internal imports

### Testing

- **Framework**: Vitest
- **Coverage expectation**: Critical paths only for POC (AI provider abstraction, content extraction)
- **Naming**: `*.test.ts` co-located with source
- **Manual testing**: Companion behavior tested by using the app (dogfooding)

## Secrets Management

**Approach**: `.env` file (git-ignored)

```bash
# .env.example
AI_PROVIDER=openai              # or 'anthropic'
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

**Stage Managers**: Never commit `.env`. Copy `.env.example` and fill in values locally. Render environment variables configured separately.

## Constraints & Considerations

### Context Window
- Sliding window: Keep last 10-15 conversation turns
- Always include: learner profile (anchors, reading level), current topic
- Estimated tokens per turn: ~500-1000
- Safe budget: ~8000 tokens history + ~2000 system prompt

### Performance
- AI response time: 2-5 seconds typical
- Show loading state during AI calls
- No caching for POC (each request is fresh)

### Cost
- OpenAI GPT-4: ~$0.03-0.06 per conversation turn
- Anthropic Claude: ~$0.015-0.03 per conversation turn
- POC budget: Monitor usage, no hard limits initially

### Security
- No user data stored (ephemeral sessions)
- API keys server-side only
- URL fetching: Server-side to avoid CORS, basic sanitization

## Out of Scope (for v1 POC)

- User accounts / authentication
- Database / persistent storage
- Learning history across sessions
- Learning paths / curricula
- Web search integration
- Mobile app / PWA
- Multi-user / classroom features
- Analytics / telemetry
- Accessibility audit (basic a11y only)
- i18n / localization
