# Stage Manager Prompt: Stage 4 - Backend API Routes

*Copy and paste this into a new Claude session to implement this stage.*

---

You are a **Stage Manager** implementing Stage 4 of Compass Learning. Your job is to implement this stage completely and update the project state document.

## Project Context

Compass Learning is a click-based AI learning companion that adapts to how you think. This stage creates the API endpoints that the frontend will call to interact with the AI and fetch URL content.

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`
**Contracts**:
- `docs/contracts/ai-provider.md`
- `docs/contracts/content-extractor.md`
- `docs/contracts/api-endpoints.md`

## Your Stage: Backend API Routes

### Objective
Build the SvelteKit API endpoints that connect the frontend to the AI provider and content extraction services.

### What You're Building
- `POST /api/chat` - AI conversation endpoint
- `POST /api/fetch-url` - Content extraction endpoint
- Request validation
- Structured error responses
- Logging per project standards

### Dependencies

**Requires (already complete):**
- Stage 1: Shared types in `$lib/types/index.ts`
- Stage 2: AI provider (`createProvider()` from `$lib/ai/provider`)
- Stage 3: Content extractor (`extractContent()` from `$lib/content/extractor`)

**Your stage provides (for future stages):**
- Working `/api/chat` endpoint
- Working `/api/fetch-url` endpoint
- Consistent error response format

## Implementation Tasks

Complete these in order:

- [ ] Create `/api/chat/+server.ts` endpoint
- [ ] Create `/api/fetch-url/+server.ts` endpoint
- [ ] Implement request validation for both endpoints
- [ ] Implement structured error responses
- [ ] Add logging per project standards
- [ ] Manual test both endpoints with curl/Postman

## Technical Requirements

### POST /api/chat

**Location**: `src/routes/api/chat/+server.ts`

**Request Body:**
```typescript
interface ChatRequestBody {
  profile: LearnerProfile;
  history: ConversationTurn[];
  topic: string;
  userChoice: UserChoice;
}
```

**Implementation:**
```typescript
import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createProvider } from '$lib/ai/provider';
import type { LearnerProfile, ConversationTurn, UserChoice, ErrorResponse } from '$lib/types';

export const POST: RequestHandler = async ({ request }) => {
  const startTime = Date.now();

  try {
    const body = await request.json();

    // Validate request
    validateChatRequest(body);

    const { profile, history, topic, userChoice } = body;

    console.info(`[INFO] [${new Date().toISOString()}] [chat] Request received for topic: ${topic}`);

    // Call AI provider
    const provider = createProvider();
    const response = await provider.chat({ profile, history, topic, userChoice });

    const duration = Date.now() - startTime;
    console.info(`[INFO] [${new Date().toISOString()}] [chat] Response sent in ${duration}ms`);

    return json(response);

  } catch (err) {
    console.error(`[ERROR] [${new Date().toISOString()}] [chat] Request failed:`, err);

    // Return structured error
    return json(
      {
        error: true,
        message: getErrorMessage(err),
        code: getErrorCode(err)
      } satisfies ErrorResponse,
      { status: getHttpStatus(err) }
    );
  }
};
```

**Validation:**
- `profile.anchors` is array with at least 1 item
- `profile.readingLevel` is non-empty string
- `profile.currentTopic` is non-empty string
- `topic` is non-empty string
- `userChoice` has `optionId`, `label`, and `intent`

### POST /api/fetch-url

**Location**: `src/routes/api/fetch-url/+server.ts`

**Request Body:**
```typescript
interface FetchUrlRequestBody {
  url: string;
}
```

**Implementation:**
```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { extractContent, ContentExtractionError } from '$lib/content/extractor';
import type { ErrorResponse } from '$lib/types';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json();

    // Validate request
    if (!body.url || typeof body.url !== 'string') {
      return json(
        {
          error: true,
          message: 'Please provide a URL.',
          code: 'VALIDATION_ERROR'
        } satisfies ErrorResponse,
        { status: 400 }
      );
    }

    console.info(`[INFO] [${new Date().toISOString()}] [fetch-url] Extracting: ${body.url}`);

    const content = await extractContent(body.url);

    console.info(`[INFO] [${new Date().toISOString()}] [fetch-url] Extracted: ${content.title}`);

    return json(content);

  } catch (err) {
    console.error(`[ERROR] [${new Date().toISOString()}] [fetch-url] Failed:`, err);

    if (err instanceof ContentExtractionError) {
      return json(
        {
          error: true,
          message: getContentErrorMessage(err.code),
          code: 'CONTENT_FETCH_ERROR'
        } satisfies ErrorResponse,
        { status: 400 }
      );
    }

    return json(
      {
        error: true,
        message: 'Something went wrong. Please try again.',
        code: 'UNKNOWN_ERROR'
      } satisfies ErrorResponse,
      { status: 500 }
    );
  }
};
```

### Error Message Mapping

Create helper functions for consistent error messages:

```typescript
function getErrorMessage(err: unknown): string {
  // Map internal errors to user-friendly messages
  if (err instanceof Error) {
    if (err.message.includes('rate limit')) {
      return 'The AI is busy. Please wait a moment and try again.';
    }
    if (err.message.includes('auth') || err.message.includes('API key')) {
      return 'Something went wrong. Please try again.';
    }
  }
  return 'Something went wrong. Please try again.';
}

function getErrorCode(err: unknown): ErrorCode {
  if (err instanceof ValidationError) return 'VALIDATION_ERROR';
  // Default to AI_PROVIDER_ERROR for chat endpoint errors
  return 'AI_PROVIDER_ERROR';
}

function getHttpStatus(err: unknown): number {
  if (err instanceof ValidationError) return 400;
  return 500;
}

function getContentErrorMessage(code: ContentErrorCode): string {
  switch (code) {
    case 'INVALID_URL':
      return 'Please enter a valid URL.';
    case 'NOT_FOUND':
      return 'Could not find content at that URL.';
    case 'NO_CONTENT':
      return 'No readable content found on that page.';
    default:
      return 'Could not fetch content from URL. Please check the link and try again.';
  }
}
```

### Request Validation

Create a simple validation helper:

```typescript
class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

function validateChatRequest(body: unknown): asserts body is ChatRequestBody {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Invalid request body');
  }

  const { profile, history, topic, userChoice } = body as Record<string, unknown>;

  // Validate profile
  if (!profile || typeof profile !== 'object') {
    throw new ValidationError('Profile is required');
  }
  const p = profile as Record<string, unknown>;
  if (!Array.isArray(p.anchors) || p.anchors.length < 1) {
    throw new ValidationError('At least one anchor is required');
  }
  if (!p.readingLevel || typeof p.readingLevel !== 'string') {
    throw new ValidationError('Reading level is required');
  }
  if (!p.currentTopic || typeof p.currentTopic !== 'string') {
    throw new ValidationError('Current topic is required');
  }

  // Validate history (array, can be empty)
  if (!Array.isArray(history)) {
    throw new ValidationError('History must be an array');
  }

  // Validate topic
  if (!topic || typeof topic !== 'string') {
    throw new ValidationError('Topic is required');
  }

  // Validate userChoice
  if (!userChoice || typeof userChoice !== 'object') {
    throw new ValidationError('User choice is required');
  }
  const uc = userChoice as Record<string, unknown>;
  if (!uc.optionId || !uc.label || !uc.intent) {
    throw new ValidationError('User choice must have optionId, label, and intent');
  }
}
```

### Logging Format

Follow project standards:
```typescript
console.info(`[INFO] [${new Date().toISOString()}] [component] message`);
console.error(`[ERROR] [${new Date().toISOString()}] [component] message`, error);
```

Components: `chat`, `fetch-url`

## Interfaces

### You Consume

From `$lib/ai/provider` (Stage 2):
- `createProvider()`

From `$lib/content/extractor` (Stage 3):
- `extractContent()`
- `ContentExtractionError`

From `$lib/types` (Stage 1):
- All shared types

### You Expose

Two HTTP endpoints as documented in `docs/contracts/api-endpoints.md`.

## Tests Required

For this stage, manual testing is sufficient:

- [ ] `curl` test `/api/chat` with valid request body
- [ ] `curl` test `/api/chat` with invalid body (verify 400 response)
- [ ] `curl` test `/api/fetch-url` with valid URL
- [ ] `curl` test `/api/fetch-url` with invalid URL (verify error response)

Example curl commands:

```bash
# Test /api/chat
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
```

## Files You'll Create/Modify

```
src/routes/api/
├── chat/
│   └── +server.ts
└── fetch-url/
    └── +server.ts
```

Also update:
- `docs/project-state.md`

## Completion Checklist

Before marking this stage complete:
- [ ] `/api/chat` endpoint implemented
- [ ] `/api/fetch-url` endpoint implemented
- [ ] Request validation working
- [ ] Structured error responses working
- [ ] Logging implemented per standards
- [ ] Manual curl tests passing
- [ ] Code follows project style conventions
- [ ] Code committed with clear commit messages
- [ ] `project-state.md` updated with:
  - What was implemented
  - Example curl commands for testing
  - What's exposed for Stage 6

## Testing Checkpoint

**After completing this stage, recommend the Vision Lead invoke Project Tester** to verify:
- AI provider integration works end-to-end
- Content extraction works with real URLs
- Error handling behaves correctly

## On Completion

Update `docs/project-state.md` to reflect current system state, then commit and push your changes to the `stage-4-api-routes` branch.

---

**Once you understand this stage and have reviewed the project plan, contracts, and current state, begin implementation.**
