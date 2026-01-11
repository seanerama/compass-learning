# Contract: Content Extractor

**Producer**: Stage 3 (Content Extraction)
**Consumer**: Stage 4 (Backend API Routes)

## Interface

```typescript
// src/lib/content/extractor.ts

import type { ExtractedContent } from '$lib/types';

/**
 * Fetches a URL and extracts the main readable content.
 * @param url - The URL to fetch and extract content from
 * @returns Extracted content with title, body, and excerpt
 * @throws ContentExtractionError on fetch or parsing failures
 */
export async function extractContent(url: string): Promise<ExtractedContent>;

/**
 * Custom error class for content extraction failures
 */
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
  | 'FETCH_FAILED'      // Network error, timeout, DNS failure
  | 'NOT_FOUND'         // 404 response
  | 'INVALID_URL'       // Malformed URL
  | 'PARSE_FAILED'      // HTML parsing or Readability failure
  | 'NO_CONTENT';       // Page has no extractable content
```

### Types Used (from shared types)

```typescript
// From $lib/types/index.ts (Stage 1)

interface ExtractedContent {
  url: string;
  title: string;
  content: string;    // Main article text (plain text or light HTML)
  excerpt: string;    // Short summary (first ~200 chars)
}
```

## Example

### Successful Extraction

```typescript
import { extractContent } from '$lib/content/extractor';

const content = await extractContent('https://example.com/article');

// Returns:
{
  url: 'https://example.com/article',
  title: 'Understanding Quantum Computing',
  content: 'Quantum computing represents a fundamental shift in how we process information...\n\nUnlike classical computers that use bits...',
  excerpt: 'Quantum computing represents a fundamental shift in how we process information. Unlike classical computers...'
}
```

### Error Handling

```typescript
import { extractContent, ContentExtractionError } from '$lib/content/extractor';

try {
  const content = await extractContent('https://example.com/404');
} catch (error) {
  if (error instanceof ContentExtractionError) {
    console.log(error.code);    // 'NOT_FOUND'
    console.log(error.url);     // 'https://example.com/404'
    console.log(error.message); // 'Page not found'
  }
}
```

## Notes

### Dependencies
- `@mozilla/readability` - Content extraction
- `jsdom` - HTML parsing

### Timeout
- Default fetch timeout: 10 seconds
- Configurable via optional parameter if needed in future

### Content Sanitization
- Remove script tags
- Remove style tags
- Strip tracking parameters from URLs in content
- Preserve basic formatting (paragraphs, lists, headers)

### What Gets Extracted
- Main article content (using Readability's content detection)
- Article title
- First ~200 characters as excerpt

### What Gets Ignored
- Navigation, sidebars, footers
- Comments sections
- Ads and promotional content
- Related article links

### URL Validation
Before fetching, validate:
- URL is well-formed
- Protocol is http or https
- Not a localhost or private IP (security)

### Rate Limiting
No built-in rate limiting. Consumer is responsible for any rate limiting logic if needed.
