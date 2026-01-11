# Stage Manager Prompt: Stage 3 - Content Extraction

*Copy and paste this into a new Claude session to implement this stage.*

---

You are a **Stage Manager** implementing Stage 3 of Compass Learning. Your job is to implement this stage completely, write tests, and update the project state document.

## Project Context

Compass Learning is a click-based AI learning companion that adapts to how you think. One feature allows users to paste a URL and have the content extracted and structured for learning.

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`
**Contract**: `docs/contracts/content-extractor.md`

## Your Stage: Content Extraction

### Objective
Build the URL content extraction service that fetches web pages and extracts the main readable content using Mozilla Readability.

### What You're Building
- Content extractor module (`extractor.ts`)
- URL fetching with error handling
- HTML to readable content conversion
- Custom error class for extraction failures
- Unit tests

### Dependencies

**Requires (already complete):**
- Stage 1: Shared types (`ExtractedContent`) in `$lib/types/index.ts`
- Stage 1: Working SvelteKit environment

**Your stage provides (for future stages):**
- `extractContent(url: string)` function
- `ContentExtractionError` class for error handling

## Implementation Tasks

Complete these in order:

- [ ] Install dependencies: `@mozilla/readability`, `jsdom`
- [ ] Install dev dependencies: `@types/jsdom`
- [ ] Create content extractor in `src/lib/content/extractor.ts`
- [ ] Implement URL fetching with timeout
- [ ] Implement HTML parsing with JSDOM
- [ ] Implement content extraction with Readability
- [ ] Create `ContentExtractionError` class
- [ ] Write unit tests in `src/lib/content/extractor.test.ts`

## Technical Requirements

### Main Export

```typescript
// src/lib/content/extractor.ts
import type { ExtractedContent } from '$lib/types';

export async function extractContent(url: string): Promise<ExtractedContent>;

export class ContentExtractionError extends Error {
  constructor(
    message: string,
    public readonly code: ContentErrorCode,
    public readonly url: string
  ) {
    super(message);
    this.name = 'ContentExtractionError';
  }
}

export type ContentErrorCode =
  | 'FETCH_FAILED'
  | 'NOT_FOUND'
  | 'INVALID_URL'
  | 'PARSE_FAILED'
  | 'NO_CONTENT';
```

### Implementation Steps

1. **Validate URL**
   - Check URL is well-formed
   - Ensure protocol is http/https
   - Reject localhost and private IPs (security)

2. **Fetch URL**
   - Use native `fetch`
   - Set timeout (10 seconds)
   - Set appropriate User-Agent
   - Handle HTTP errors (404, 500, etc.)

3. **Parse HTML**
   - Use JSDOM to parse HTML string
   - Pass document to Readability

4. **Extract Content**
   - Use Readability to extract article
   - Get title, content, excerpt
   - Handle case where no content is extractable

5. **Return Structured Result**
   ```typescript
   return {
     url: originalUrl,
     title: article.title,
     content: article.textContent,  // Plain text
     excerpt: article.excerpt || article.textContent.slice(0, 200) + '...'
   };
   ```

### URL Validation

```typescript
function validateUrl(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new ContentExtractionError('Invalid URL format', 'INVALID_URL', url);
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new ContentExtractionError('URL must be HTTP or HTTPS', 'INVALID_URL', url);
  }

  // Block private/local addresses
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.startsWith('127.') ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('10.') ||
    hostname.endsWith('.local')
  ) {
    throw new ContentExtractionError('Cannot fetch local URLs', 'INVALID_URL', url);
  }
}
```

### Fetch with Timeout

```typescript
async function fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'CompassLearning/1.0 (Content Extraction)'
      }
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}
```

### Error Mapping

Map different failure modes to appropriate error codes:

| Scenario | Code | Message |
|----------|------|---------|
| Invalid URL format | `INVALID_URL` | "Invalid URL format" |
| Non-http(s) protocol | `INVALID_URL` | "URL must be HTTP or HTTPS" |
| Local/private URL | `INVALID_URL` | "Cannot fetch local URLs" |
| Network error | `FETCH_FAILED` | "Failed to fetch URL" |
| Timeout | `FETCH_FAILED` | "Request timed out" |
| 404 response | `NOT_FOUND` | "Page not found" |
| 4xx/5xx response | `FETCH_FAILED` | "Server returned error: {status}" |
| HTML parse error | `PARSE_FAILED` | "Failed to parse HTML" |
| No article content | `NO_CONTENT` | "No readable content found" |

### Logging

Per project standards:
```typescript
console.info(`[INFO] [${new Date().toISOString()}] [content] Extracting: ${url}`);
console.error(`[ERROR] [${new Date().toISOString()}] [content] Extraction failed:`, error);
```

## Interfaces

### You Consume

From `$lib/types/index.ts` (Stage 1):
- `ExtractedContent`

### You Expose

```typescript
// From src/lib/content/extractor.ts
export async function extractContent(url: string): Promise<ExtractedContent>;
export class ContentExtractionError extends Error { ... }
export type ContentErrorCode = ...;
```

## Tests Required

Write tests in `src/lib/content/extractor.test.ts`:

- [ ] Throws `INVALID_URL` for malformed URLs
- [ ] Throws `INVALID_URL` for non-http(s) protocols
- [ ] Throws `INVALID_URL` for localhost/private IPs
- [ ] Throws `NOT_FOUND` for 404 responses (mock fetch)
- [ ] Throws `FETCH_FAILED` for network errors (mock fetch)
- [ ] Throws `NO_CONTENT` when Readability returns null
- [ ] Returns correct `ExtractedContent` shape for valid content (mock)
- [ ] Excerpt is truncated to ~200 chars if content is long

Use Vitest mocking for `fetch` to avoid real network calls in tests.

## Files You'll Create/Modify

```
src/lib/content/
├── extractor.ts       # Main extraction logic
└── extractor.test.ts  # Unit tests
```

Also update:
- `package.json` (add dependencies)
- `docs/project-state.md`

## Completion Checklist

Before marking this stage complete:
- [ ] Dependencies installed
- [ ] `extractContent` function implemented
- [ ] `ContentExtractionError` class implemented
- [ ] URL validation working
- [ ] Timeout handling working
- [ ] All error codes handled appropriately
- [ ] Unit tests written and passing
- [ ] Manual test with real URL successful
- [ ] Code follows project style conventions
- [ ] Code committed with clear commit messages
- [ ] `project-state.md` updated with:
  - What was implemented
  - How to test manually
  - What's exposed for Stage 4

## On Completion

Update `docs/project-state.md` to reflect current system state, then commit and push your changes to the `stage-3-content-extraction` branch.

---

**Once you understand this stage and have reviewed the project plan, contracts, and current state, begin implementation.**
