# Project State: Compass Learning

**Last Updated**: 2026-01-11
**Current Stage**: Stage 6 Complete (POC Complete)

## Overview

This document tracks the current state of the Compass Learning project. Each Stage Manager updates this document upon completing their stage.

## Stage Status

| Stage | Name | Status | Branch | Notes |
|-------|------|--------|--------|-------|
| 1 | Project Foundation | Complete | `stage-1-foundation` | All types and project scaffold ready |
| 2 | AI Provider Layer | Complete | `stage-2-ai-provider` | OpenAI and Anthropic providers with tool use |
| 3 | Content Extraction | Complete | `stage-3-content-extraction` | URL fetching with Readability extraction |
| 4 | Backend API Routes | Complete | `stage-4-api-routes` | Chat and fetch-url endpoints working |
| 5 | Frontend Stores & Setup | Complete | `stage-5-frontend-setup` | Svelte stores and setup flow UI |
| 6 | Learning Interface | Complete | `stage-6-learning-interface` | POC fully functional end-to-end |

## What's Implemented

- SvelteKit project with TypeScript (strict mode)
- Tailwind CSS v4 with PostCSS
- ESLint with Svelte plugin and TypeScript support
- Prettier with Svelte support
- All shared TypeScript types
- Working setup flow on landing page (/)
- Complete learning interface at /learn
- AI Provider abstraction with OpenAI and Anthropic implementations
- System prompt for learning companion behavior
- Content extraction service with URL validation and Readability
- Frontend stores for learner profile and conversation history
- SetupForm, TopicInput, ChatMessage, and OptionButtons UI components
- Unit tests with Vitest
- API endpoint: POST /api/chat (AI conversation)
- API endpoint: POST /api/fetch-url (content extraction)

## How to Run

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev

# Build for production
npm run build

# Run linting
npm run lint

# Run TypeScript checks
npm run check

# Run unit tests
npm run test
```

## What's Exposed / Available

### Types (Stage 1)

All types are exported from `$lib/types/index.ts`:

```typescript
// Learner Profile
LearnerProfile { anchors, readingLevel, currentTopic }

// Conversation
ConversationTurn { role, content, options?, userChoice? }
Option { id, label, intent }
OptionIntent (type)
UserChoice { optionId, label, intent }

// AI Response
AIResponse { explanation, checkIn?, options }

// URL Content
ExtractedContent { url, title, content, excerpt }

// Error Handling
ErrorResponse { error, message, code }
ErrorCode (type)
```

### AI Provider (Stage 2)

Exported from `$lib/ai/provider.ts`:

```typescript
// Factory function
createProvider(): AIProvider          // Uses AI_PROVIDER env var
createProviderByName(name): AIProvider // Manual provider selection

// Interface
AIProvider { chat(request: ChatRequest): Promise<AIResponse> }

// Request type
ChatRequest { profile, history, topic, userChoice }
```

**Usage:**
```typescript
import { createProvider } from '$lib/ai/provider';

const provider = createProvider();
const response = await provider.chat({
  profile: { anchors: [...], readingLevel: '...', currentTopic: '...' },
  history: [...],
  topic: '...',
  userChoice: { optionId: '...', label: '...', intent: '...' }
});
// response: { explanation: string, checkIn?: string, options: Option[] }
```

### Content Extraction (Stage 3)

Exported from `$lib/content/extractor.ts`:

```typescript
// Main function
extractContent(url: string): Promise<ExtractedContent>

// Error handling
ContentExtractionError { code, url, message }
ContentErrorCode = 'FETCH_FAILED' | 'NOT_FOUND' | 'INVALID_URL' | 'PARSE_FAILED' | 'NO_CONTENT'
```

**Usage:**
```typescript
import { extractContent, ContentExtractionError } from '$lib/content/extractor';

try {
  const content = await extractContent('https://example.com/article');
  // content: { url, title, content, excerpt }
} catch (error) {
  if (error instanceof ContentExtractionError) {
    console.log(error.code);    // e.g., 'NOT_FOUND'
    console.log(error.url);     // original URL
    console.log(error.message); // human-readable message
  }
}
```

### API Endpoints (Stage 4)

Endpoints available at `src/routes/api/`:

```typescript
// POST /api/chat
// Sends user choice to AI, returns structured response
{
  request: { profile, history, topic, userChoice },
  response: AIResponse  // { explanation, checkIn?, options }
}

// POST /api/fetch-url
// Extracts content from URL
{
  request: { url: string },
  response: ExtractedContent  // { url, title, content, excerpt }
}
```

**Usage:**
```typescript
// Chat with AI
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ profile, history, topic, userChoice })
});
const aiResponse = await response.json();

// Fetch URL content
const response = await fetch('/api/fetch-url', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'https://example.com/article' })
});
const content = await response.json();
```

**Error Responses:**
```typescript
// All errors follow this format:
{ error: true, message: string, code: ErrorCode }
// Codes: VALIDATION_ERROR, AI_PROVIDER_ERROR, CONTENT_FETCH_ERROR, UNKNOWN_ERROR
```

### Frontend Stores (Stage 5)

Exported from `$lib/stores/learner.ts`:

```typescript
// Main store
learnerStore: Writable<LearnerProfile | null>

// Derived store
isProfileComplete: Readable<boolean>  // true when anchors >= 3, readingLevel set, topic set

// Helper functions
updateLearner(profile: Partial<LearnerProfile>): void
resetLearner(): void
```

Exported from `$lib/stores/conversation.ts`:

```typescript
// Main store
conversationStore: Writable<ConversationTurn[]>

// Helper functions
addUserTurn(choice: UserChoice): void
addAssistantTurn(response: AIResponse): void
getHistory(maxTurns?: number): ConversationTurn[]  // default 15
clearConversation(): void
```

**Usage:**
```typescript
import { learnerStore, isProfileComplete, updateLearner } from '$lib/stores/learner';
import { conversationStore, addUserTurn, addAssistantTurn } from '$lib/stores/conversation';

// Update learner profile
updateLearner({ anchors: ['cooking', 'music', 'games'], readingLevel: 'high school' });

// Check if profile is complete
$isProfileComplete // true/false

// Add conversation turns
addUserTurn({ optionId: '1', label: 'Tell me more', intent: 'go_deeper' });
addAssistantTurn({ explanation: '...', options: [...] });
```

**Components:**
- `SetupForm.svelte` - Collects anchors (min 3) and reading level
- `TopicInput.svelte` - Collects learning topic and optional URL

### Learning Interface (Stage 6)

The complete learning experience at `/learn`:

**Components:**
- `ChatMessage.svelte` - Displays assistant explanations (with markdown) and user selections
- `OptionButtons.svelte` - Clickable option buttons for user responses

**Page Features:**
- Redirects to `/` if no learner profile set
- Makes initial AI call on page load
- Click-based conversation flow with AI
- Loading state with animated dots during API calls
- Error handling with retry button
- Auto-scroll to newest messages
- Check-in prompts displayed distinctly
- "Start Over" button to reset and return to setup

**Usage:**
1. Complete setup flow at `/`
2. Navigate to `/learn` (automatic on setup completion)
3. Read AI explanation and click an option to continue
4. Conversation builds naturally through click interactions

## Test Coverage

Unit tests in `src/lib/ai/provider.test.ts`:
- `createProviderByName()` returns correct provider for 'openai' and 'anthropic'
- `createProviderByName()` throws on invalid provider name
- `OpenAIProvider` throws if OPENAI_API_KEY not set
- `OpenAIProvider` parses tool response correctly
- `AnthropicProvider` throws if ANTHROPIC_API_KEY not set
- `AnthropicProvider` parses tool use block correctly

Unit tests in `src/lib/content/extractor.test.ts`:
- Throws `INVALID_URL` for malformed URLs
- Throws `INVALID_URL` for non-http(s) protocols
- Throws `INVALID_URL` for localhost/private IPs
- Throws `NOT_FOUND` for 404 responses
- Throws `FETCH_FAILED` for network errors and timeouts
- Throws `NO_CONTENT` when Readability returns null
- Returns correct `ExtractedContent` shape for valid content
- Excerpt handling for long and short articles
- `ContentExtractionError` has correct properties

Run tests with: `npm run test`

Additional verification:
- `npm run dev` - starts without errors
- `npm run build` - completes without errors
- `npm run lint` - passes
- `npm run check` - TypeScript compiles with no errors

## Known Issues / Limitations

- Using Tailwind CSS v4 (latest) with `@tailwindcss/postcss` plugin
- adapter-auto will need Render environment for production deployment

## Environment Setup

1. Copy `.env.example` to `.env`
2. Fill in API keys (required for Stage 2+)
3. Run `npm install`
4. Run `npm run dev`

---

## Stage Completion Log

### Stage 1: Project Foundation - Completed 2026-01-11

**What was implemented:**
- SvelteKit project with TypeScript strict mode
- Tailwind CSS v4 with @tailwindcss/postcss
- ESLint with Svelte plugin and Prettier integration
- Prettier with Svelte support
- All shared TypeScript types in `$lib/types/index.ts`
- `.env.example` with AI provider configuration
- Placeholder route files (`+page.svelte`, `+layout.svelte`, `/learn/+page.svelte`)
- Placeholder directories (`lib/ai/`, `lib/content/`, `lib/stores/`, `lib/components/`)
- README.md with setup and run instructions

**How to test:**
- `npm run dev` - starts dev server at http://localhost:5173
- `npm run build` - builds for production
- `npm run lint` - runs ESLint
- `npm run check` - runs TypeScript type checking
- Visit http://localhost:5173 to see placeholder pages with Tailwind styling

**What's available for next stages:**
- Working SvelteKit dev environment
- All shared TypeScript types in `$lib/types/index.ts`
- Configured Tailwind CSS with utility classes
- ESLint and Prettier configuration
- Project structure ready to build into

**Notes:**
- Using Tailwind CSS v4 which uses `@import 'tailwindcss'` syntax instead of `@tailwind` directives
- PostCSS configured with `@tailwindcss/postcss` plugin
- ESLint flat config format used (`eslint.config.js`)

### Stage 2: AI Provider Layer - Completed 2026-01-11

**What was implemented:**
- AI provider abstraction with `createProvider()` factory function
- OpenAI provider implementation using `gpt-4o` model (configurable via `OPENAI_MODEL` env var)
- Anthropic provider implementation using `claude-3-5-sonnet-20241022` model (configurable via `ANTHROPIC_MODEL` env var)
- Both providers use tool/function calling to ensure structured `AIResponse` output
- System prompt in `src/lib/ai/prompts/companion.md` defining learning companion behavior
- AI-specific types (`AIProvider`, `ChatRequest`) in `src/lib/ai/types.ts`
- Unit tests using Vitest in `src/lib/ai/provider.test.ts`
- Added `@types/node` for Node.js type support
- Added Vitest configuration in `vite.config.ts`

**Files created:**
- `src/lib/ai/types.ts` - AI provider interface and ChatRequest type
- `src/lib/ai/provider.ts` - Provider factory functions
- `src/lib/ai/openai.ts` - OpenAI provider implementation
- `src/lib/ai/anthropic.ts` - Anthropic provider implementation
- `src/lib/ai/prompts/companion.md` - System prompt for learning companion
- `src/lib/ai/provider.test.ts` - Unit tests

**How to test:**
- `npm run test` - runs unit tests (7 passing)
- `npm run check` - TypeScript compiles with no errors
- Manual integration test requires real API keys in `.env`

**What's available for Stage 4 (API Routes):**
- `createProvider()` - creates provider based on `AI_PROVIDER` env var
- `createProviderByName(name)` - creates provider by explicit name
- `provider.chat(request)` - sends chat request, returns `AIResponse`
- System prompt automatically loaded and prepended to requests

**Notes:**
- Providers load system prompt from file at module load time
- Model names configurable via `OPENAI_MODEL` and `ANTHROPIC_MODEL` env vars
- Errors are logged and re-thrown for API route handling

### Stage 3: Content Extraction - Completed 2026-01-11

**What was implemented:**
- Content extraction service using Mozilla Readability
- URL validation (blocks localhost, private IPs, non-http(s) protocols)
- Fetch with configurable timeout (default 10 seconds)
- HTML parsing with JSDOM
- Custom `ContentExtractionError` class with error codes
- Comprehensive unit tests using Vitest with mocked fetch

**Files created:**
- `src/lib/content/extractor.ts` - Main extraction logic
- `src/lib/content/extractor.test.ts` - Unit tests (13 tests)

**How to test:**
- `npm run test` - runs unit tests (20 total, 13 new for content extraction)
- `npm run check` - TypeScript compiles with no errors
- Manual test: Import `extractContent` and call with a real URL

**What's available for Stage 4 (API Routes):**
- `extractContent(url)` - fetches URL and returns `ExtractedContent`
- `ContentExtractionError` - custom error class with `code`, `url`, `message`
- Error codes: `FETCH_FAILED`, `NOT_FOUND`, `INVALID_URL`, `PARSE_FAILED`, `NO_CONTENT`

**Notes:**
- Uses `@mozilla/readability` for content extraction
- Uses `jsdom` for HTML parsing
- Security: Blocks requests to localhost and private IP ranges
- Returns plain text content (not HTML)

### Stage 4: Backend API Routes - Completed 2026-01-11

**What was implemented:**
- POST /api/chat endpoint for AI conversation
- POST /api/fetch-url endpoint for content extraction
- Request validation with structured error responses
- User-friendly error messages mapped from internal errors
- Logging per project standards (INFO for requests, ERROR for failures)

**Files created:**
- `src/routes/api/chat/+server.ts` - Chat endpoint
- `src/routes/api/fetch-url/+server.ts` - Content extraction endpoint

**How to test (curl commands):**
```bash
# Test /api/chat (requires dev server running)
curl -X POST http://localhost:5173/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "profile": {
      "anchors": ["cooking", "video games"],
      "readingLevel": "high school",
      "currentTopic": "photosynthesis"
    },
    "history": [],
    "topic": "photosynthesis",
    "userChoice": {
      "optionId": "start",
      "label": "Start learning",
      "intent": "continue"
    }
  }'

# Test /api/fetch-url
curl -X POST http://localhost:5173/api/fetch-url \
  -H "Content-Type: application/json" \
  -d '{"url": "https://en.wikipedia.org/wiki/Photosynthesis"}'

# Test validation error
curl -X POST http://localhost:5173/api/chat \
  -H "Content-Type: application/json" \
  -d '{}'
# Returns: { "error": true, "message": "Invalid request body", "code": "VALIDATION_ERROR" }
```

**What's available for Stage 6 (Learning Interface):**
- `POST /api/chat` - Send `{ profile, history, topic, userChoice }`, receive `AIResponse`
- `POST /api/fetch-url` - Send `{ url }`, receive `ExtractedContent`
- Structured error responses with user-friendly messages

**Notes:**
- Endpoints use Stage 2 `createProvider()` and Stage 3 `extractContent()`
- Validation errors return HTTP 400, server errors return HTTP 500
- All responses are JSON (success or error)

### Stage 5: Frontend Stores & Setup Flow - Completed 2026-01-11

**What was implemented:**
- Learner store with `learnerStore`, `isProfileComplete`, `updateLearner()`, `resetLearner()`
- Conversation store with sliding window (max 15 turns) and helper functions
- SetupForm component collecting anchors (min 3) and reading level
- TopicInput component collecting learning topic and optional URL
- Two-step setup flow with progress indicator
- Root layout with gray background wrapper
- Form validation with user-friendly error messages
- Navigation to /learn on completion

**Files created:**
- `src/lib/stores/learner.ts` - Learner profile store
- `src/lib/stores/conversation.ts` - Conversation history store
- `src/lib/components/SetupForm.svelte` - Anchor and reading level collection
- `src/lib/components/TopicInput.svelte` - Topic selection

**Files modified:**
- `src/routes/+layout.svelte` - Added gray background and title
- `src/routes/+page.svelte` - Complete setup flow implementation

**How to test:**
- `npm run dev` - starts dev server at http://localhost:5173
- Visit http://localhost:5173 to see the setup flow
- Add 3+ anchors, enter reading level, click Continue
- Enter topic, click Start Learning to navigate to /learn
- `npm run check` - TypeScript compiles with no errors
- `npm run build` - builds for production

**What's available for Stage 6 (Learning Interface):**
- `learnerStore` - populated with anchors, readingLevel, currentTopic after setup
- `conversationStore` - cleared and ready for new conversation
- `isProfileComplete` - derived store to check if profile is valid
- `addUserTurn()`, `addAssistantTurn()` - for building conversation history
- `getHistory()` - for retrieving conversation context (max 15 turns)

**Notes:**
- Uses Svelte 5 runes (`$state`, `$derived`, `$props`) for reactivity
- Components use callback props pattern instead of event dispatcher
- Stores are in-memory only (no persistence) as per POC requirements
- Setup flow validates that anchors >= 3 before allowing Continue

### Stage 6: Learning Interface - Completed 2026-01-11

**What was implemented:**
- ChatMessage component with basic markdown rendering (bold, italic, headers, lists)
- OptionButtons component with accessible, mobile-friendly buttons
- Complete learning page at `/learn` with:
  - Profile validation and redirect to setup if incomplete
  - Initial AI call on page load
  - Click → API → display conversation flow
  - Loading state with animated dots
  - Error handling with retry button
  - Auto-scroll to new messages using `$effect` and `tick()`
  - Check-in prompt display with distinct styling
  - "Start Over" button to reset session
- Fixed ESLint configuration to support TypeScript in Svelte files
- Fixed AI provider imports to use Vite's `?raw` import for production builds

**Files created:**
- `src/lib/components/ChatMessage.svelte` - Message display component
- `src/lib/components/OptionButtons.svelte` - Clickable options component

**Files modified:**
- `src/routes/learn/+page.svelte` - Complete learning interface implementation
- `src/lib/ai/openai.ts` - Changed to Vite `?raw` import for system prompt
- `src/lib/ai/anthropic.ts` - Changed to Vite `?raw` import for system prompt
- `src/lib/components/SetupForm.svelte` - Added key to `{#each}` block
- `src/app.d.ts` - Added TypeScript declaration for `?raw` imports
- `eslint.config.js` - Added TypeScript support for Svelte files

**How to test the full flow:**
1. `npm run dev` - start development server
2. Visit http://localhost:5173
3. Complete setup:
   - Add 3+ knowledge anchors (e.g., "cooking", "video games", "music")
   - Enter reading level (e.g., "high school")
   - Click Continue
   - Enter a topic to learn (e.g., "photosynthesis")
   - Click Start Learning
4. On the /learn page:
   - Wait for initial AI response to load
   - Click any option to continue the conversation
   - Observe loading state during API calls
   - Try multiple turns to build conversation
   - Click "Start Over" to reset and return to setup

**Verification commands:**
```bash
npm run check   # TypeScript compiles with no errors
npm run lint    # ESLint passes
npm run build   # Production build succeeds
npm run test    # All 20 unit tests pass
```

**Known limitations:**
- Markdown rendering is basic (no code blocks, links, or images)
- No conversation persistence (refreshing page loses history)
- Check-in prompts are optional and depend on AI response
- No offline support or graceful degradation

**Notes:**
- Uses Svelte 5 runes throughout (`$state`, `$derived`, `$effect`, `$props`)
- Auto-scroll uses `tick()` to wait for DOM update before scrolling
- Components use callback props pattern consistent with Stage 5
- ESLint required `typescript-eslint` package for TypeScript support in Svelte files

---

## POC Complete

The Compass Learning POC is now fully functional. Users can:
1. Set up their learner profile with knowledge anchors and reading level
2. Choose a topic to learn
3. Interact with an AI learning companion through click-based conversation
4. Navigate learning through various intents (go deeper, examples, different angles, etc.)
5. Reset and start over at any time

**Recommended next steps for production:**
- Add conversation persistence (localStorage or database)
- Implement URL content extraction in the learning flow
- Add more sophisticated markdown rendering
- Implement session management and user authentication
- Add analytics and learning progress tracking
- Conduct user testing with ADHD learners
