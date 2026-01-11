# Contract: AI Provider

**Producer**: Stage 2 (AI Provider Layer)
**Consumer**: Stage 4 (Backend API Routes)

## Interface

### Provider Factory

```typescript
// src/lib/ai/provider.ts

import type { AIProvider } from './types';

/**
 * Creates an AI provider instance based on AI_PROVIDER env var.
 * @returns AIProvider instance (OpenAI or Anthropic)
 * @throws Error if AI_PROVIDER is not set or invalid
 */
export function createProvider(): AIProvider;
```

### AIProvider Interface

```typescript
// src/lib/ai/types.ts

export interface AIProvider {
  /**
   * Send a chat request to the AI and receive a structured response.
   */
  chat(request: ChatRequest): Promise<AIResponse>;
}

export interface ChatRequest {
  profile: LearnerProfile;
  history: ConversationTurn[];
  topic: string;
  userChoice: UserChoice;
}

export interface AIResponse {
  explanation: string;      // Main content (markdown supported)
  checkIn?: string;         // Optional check-in question
  options: Option[];        // 2-5 clickable options
}
```

### Types Used (from shared types)

```typescript
// These come from $lib/types/index.ts (Stage 1)

interface LearnerProfile {
  anchors: string[];
  readingLevel: string;
  currentTopic: string;
}

interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
  options?: Option[];
  userChoice?: UserChoice;
}

interface Option {
  id: string;
  label: string;
  intent: OptionIntent;
}

interface UserChoice {
  optionId: string;
  label: string;
  intent: OptionIntent;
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
```

## Example

### Request

```typescript
const provider = createProvider();

const response = await provider.chat({
  profile: {
    anchors: ['cooking', 'video games', 'gardening'],
    readingLevel: 'high school',
    currentTopic: 'photosynthesis'
  },
  history: [
    {
      role: 'assistant',
      content: 'Photosynthesis is how plants make food from sunlight...',
      options: [
        { id: '1', label: 'Go deeper', intent: 'go_deeper' },
        { id: '2', label: 'Like cooking?', intent: 'use_anchor' }
      ]
    }
  ],
  topic: 'photosynthesis',
  userChoice: {
    optionId: '2',
    label: 'Like cooking?',
    intent: 'use_anchor'
  }
});
```

### Response

```typescript
{
  explanation: "Great question! Think of photosynthesis like cooking a meal...\n\nJust like you need ingredients (flour, eggs, butter) and energy (your stove), plants need ingredients (water, CO2) and energy (sunlight)...",
  checkIn: "Does the cooking comparison help? Want me to try a different angle?",
  options: [
    { id: "1", label: "Go deeper into the chemistry", intent: "go_deeper" },
    { id: "2", label: "What about the 'recipe'?", intent: "example" },
    { id: "3", label: "Zoom out - why does this matter?", intent: "zoom_out" },
    { id: "4", label: "Try video games instead", intent: "use_anchor" }
  ]
}
```

## Notes

### Error Handling
- Provider throws on API errors (network, auth, rate limits)
- Consumer (Stage 4) is responsible for catching and returning structured error responses

### Tool Use Implementation
Both OpenAI and Anthropic implementations must use tool/function calling to ensure structured output. The response format is enforced via:
- OpenAI: `tools` parameter with function definition
- Anthropic: `tools` parameter with input schema

### System Prompt
The system prompt (`src/lib/ai/prompts/companion.md`) is loaded and prepended to each request internally by the provider. Consumers don't need to manage the system prompt.

### Environment Variables Required
```bash
AI_PROVIDER=openai  # or 'anthropic'
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```
