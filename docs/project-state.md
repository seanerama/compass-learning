# Project State: Compass Learning

**Last Updated**: 2026-01-11
**Current Stage**: Stage 3 Complete

## Overview

This document tracks the current state of the Compass Learning project. Each Stage Manager updates this document upon completing their stage.

## Stage Status

| Stage | Name | Status | Branch | Notes |
|-------|------|--------|--------|-------|
| 1 | Project Foundation | Complete | `stage-1-foundation` | All types and project scaffold ready |
| 2 | AI Provider Layer | Complete | `stage-2-ai-provider` | OpenAI and Anthropic providers with tool use |
| 3 | Content Extraction | Complete | `stage-3-content-extraction` | URL fetching with Readability extraction |
| 4 | Backend API Routes | Not Started | `stage-4-api-routes` | |
| 5 | Frontend Stores & Setup | Not Started | `stage-5-frontend-setup` | |
| 6 | Learning Interface | Not Started | `stage-6-learning-interface` | |

## What's Implemented

- SvelteKit project with TypeScript (strict mode)
- Tailwind CSS v4 with PostCSS
- ESLint with Svelte plugin
- Prettier with Svelte support
- All shared TypeScript types
- Placeholder routes (/ and /learn)
- Placeholder directories for future stages
- AI Provider abstraction with OpenAI and Anthropic implementations
- System prompt for learning companion behavior
- Content extraction service with URL validation and Readability
- Unit tests with Vitest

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
*Not yet available.*

### Frontend Stores (Stage 5)
*Not yet available.*

### Learning Interface (Stage 6)
*Not yet available.*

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
