# Contract: API Endpoints

**Producer**: Stage 4 (Backend API Routes)
**Consumer**: Stage 6 (Learning Interface)

## Interface

### POST /api/chat

Sends a user action to the AI and receives a structured response.

#### Request

```typescript
// POST /api/chat
// Content-Type: application/json

interface ChatRequestBody {
  profile: LearnerProfile;
  history: ConversationTurn[];
  topic: string;
  userChoice: UserChoice;
}
```

#### Success Response (200)

```typescript
interface ChatSuccessResponse {
  explanation: string;
  checkIn?: string;
  options: Option[];
}
```

#### Error Response (4xx/5xx)

```typescript
interface ErrorResponse {
  error: true;
  message: string;  // User-friendly message
  code: ErrorCode;
}

type ErrorCode =
  | 'VALIDATION_ERROR'    // Invalid request body
  | 'AI_PROVIDER_ERROR'   // AI API failed
  | 'UNKNOWN_ERROR';      // Unexpected error
```

---

### POST /api/fetch-url

Fetches and extracts content from a URL.

#### Request

```typescript
// POST /api/fetch-url
// Content-Type: application/json

interface FetchUrlRequestBody {
  url: string;
}
```

#### Success Response (200)

```typescript
interface FetchUrlSuccessResponse {
  url: string;
  title: string;
  content: string;
  excerpt: string;
}
```

#### Error Response (4xx/5xx)

```typescript
interface ErrorResponse {
  error: true;
  message: string;
  code: ErrorCode;
}

type ErrorCode =
  | 'VALIDATION_ERROR'      // Invalid/missing URL
  | 'CONTENT_FETCH_ERROR'   // Failed to fetch or parse
  | 'UNKNOWN_ERROR';
```

---

## Examples

### POST /api/chat - Success

**Request:**
```bash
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
```

**Response (200):**
```json
{
  "explanation": "Let's explore photosynthesis! Think of it as a plant's way of cooking its own food...",
  "checkIn": "Ready to dive in?",
  "options": [
    { "id": "1", "label": "Go deeper", "intent": "go_deeper" },
    { "id": "2", "label": "Like cooking?", "intent": "use_anchor" },
    { "id": "3", "label": "See an example", "intent": "example" }
  ]
}
```

### POST /api/chat - Error

**Response (500):**
```json
{
  "error": true,
  "message": "Something went wrong. Please try again.",
  "code": "AI_PROVIDER_ERROR"
}
```

### POST /api/fetch-url - Success

**Request:**
```bash
curl -X POST http://localhost:5173/api/fetch-url \
  -H "Content-Type: application/json" \
  -d '{"url": "https://en.wikipedia.org/wiki/Photosynthesis"}'
```

**Response (200):**
```json
{
  "url": "https://en.wikipedia.org/wiki/Photosynthesis",
  "title": "Photosynthesis - Wikipedia",
  "content": "Photosynthesis is a process used by plants and other organisms to convert light energy...",
  "excerpt": "Photosynthesis is a process used by plants and other organisms to convert light energy..."
}
```

### POST /api/fetch-url - Error

**Response (400):**
```json
{
  "error": true,
  "message": "Could not fetch content from URL. Please check the link and try again.",
  "code": "CONTENT_FETCH_ERROR"
}
```

---

## Notes

### Request Validation

**/api/chat validates:**
- `profile.anchors` is array with at least 1 item
- `profile.readingLevel` is non-empty string
- `profile.currentTopic` is non-empty string
- `topic` is non-empty string
- `userChoice` has required fields

**/api/fetch-url validates:**
- `url` is present and non-empty
- `url` is a valid URL format

### Error Messages

Error messages should be user-friendly, not technical. Map internal errors to appropriate messages:

| Internal Error | User Message |
|----------------|--------------|
| AI rate limit | "The AI is busy. Please wait a moment and try again." |
| AI auth error | "Something went wrong. Please try again." |
| Network timeout | "Request took too long. Please try again." |
| Invalid URL | "Please enter a valid URL." |
| Content not found | "Could not find content at that URL." |

### Logging

Log at appropriate levels per project standards:
- `info`: Request received, response time
- `error`: API failures with details
- `debug`: Full request/response (dev only)

### CORS

Not needed for POC (same-origin requests only).
