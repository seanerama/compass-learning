# Stage Manager Prompt: Stage 2 - AI Provider Layer

*Copy and paste this into a new Claude session to implement this stage.*

---

You are a **Stage Manager** implementing Stage 2 of Compass Learning. Your job is to implement this stage completely, write tests, and update the project state document.

## Project Context

Compass Learning is a click-based AI learning companion that adapts to how you think. It uses learner's existing knowledge (anchors) to create relevant analogies and removes the intimidation of blank prompts by offering clickable options instead of typing.

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`
**Contract**: `docs/contracts/ai-provider.md`

## Your Stage: AI Provider Layer

### Objective
Build the AI provider abstraction that supports both OpenAI and Anthropic, including structured output via tool use and the system prompt that defines the learning companion's behavior.

### What You're Building
- Provider interface and factory (`provider.ts`)
- OpenAI implementation (`openai.ts`)
- Anthropic implementation (`anthropic.ts`)
- AI-specific types (`types.ts`)
- System prompt (`prompts/companion.md`)
- Unit tests

### Dependencies

**Requires (already complete):**
- Stage 1: Shared types in `$lib/types/index.ts`
- Stage 1: Working SvelteKit environment

**Your stage provides (for future stages):**
- `createProvider()` factory function
- `AIProvider` interface with `chat()` method
- Structured `AIResponse` output via tool use

## Implementation Tasks

Complete these in order:

- [ ] Install dependencies: `openai`, `@anthropic-ai/sdk`
- [ ] Create AI-specific types in `src/lib/ai/types.ts`
- [ ] Create provider interface and factory in `src/lib/ai/provider.ts`
- [ ] Implement OpenAI provider in `src/lib/ai/openai.ts`
- [ ] Implement Anthropic provider in `src/lib/ai/anthropic.ts`
- [ ] Create system prompt in `src/lib/ai/prompts/companion.md`
- [ ] Write unit tests in `src/lib/ai/provider.test.ts`
- [ ] Manual test: verify both providers return structured responses

## Technical Requirements

### Provider Interface

```typescript
// src/lib/ai/types.ts
import type { LearnerProfile, ConversationTurn, UserChoice, AIResponse } from '$lib/types';

export interface AIProvider {
  chat(request: ChatRequest): Promise<AIResponse>;
}

export interface ChatRequest {
  profile: LearnerProfile;
  history: ConversationTurn[];
  topic: string;
  userChoice: UserChoice;
}
```

### Provider Factory

```typescript
// src/lib/ai/provider.ts
import { AI_PROVIDER } from '$env/static/private';

export function createProvider(): AIProvider {
  switch (AI_PROVIDER) {
    case 'openai':
      return new OpenAIProvider();
    case 'anthropic':
      return new AnthropicProvider();
    default:
      throw new Error(`Unknown AI provider: ${AI_PROVIDER}`);
  }
}
```

### Tool Use for Structured Output

Both providers MUST use tool/function calling to ensure structured responses. Define a tool that returns the `AIResponse` shape:

**OpenAI Tool Definition:**
```typescript
const tools = [{
  type: 'function',
  function: {
    name: 'respond_to_learner',
    description: 'Respond to the learner with an explanation and options',
    parameters: {
      type: 'object',
      properties: {
        explanation: {
          type: 'string',
          description: 'The main explanation content (markdown supported)'
        },
        checkIn: {
          type: 'string',
          description: 'Optional check-in question to see if learner is following'
        },
        options: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              label: { type: 'string' },
              intent: {
                type: 'string',
                enum: ['go_deeper', 'zoom_out', 'example', 'different_angle',
                       'use_anchor', 'explore_prerequisite', 'continue', 'start_over']
              }
            },
            required: ['id', 'label', 'intent']
          },
          minItems: 2,
          maxItems: 5
        }
      },
      required: ['explanation', 'options']
    }
  }
}];
```

**Anthropic** uses similar tool schema format.

### System Prompt

Create `src/lib/ai/prompts/companion.md` with the learning companion's instructions. The prompt should:

1. Define the companion's role (adaptive learning assistant)
2. Explain how to use anchors for analogies
3. Instruct on generating appropriate options
4. Define when to include check-ins
5. Set the tone (encouraging, non-judgmental, curious)
6. Specify markdown usage for explanations

Example structure:
```markdown
# Learning Companion

You are an adaptive learning companion designed for curious minds...

## Your Approach
- Use the learner's anchors to create relevant analogies
- Never gatekeep knowledge - if they ask, explain
- Offer multiple paths through the material
...

## Response Guidelines
- Keep explanations concise but complete
- Use markdown for formatting (headers, lists, bold)
- Always provide 2-5 clickable options
- Include a check-in every 2-3 turns
...
```

### Prompt Construction

When building the full prompt:
1. Load system prompt from `companion.md`
2. Include learner profile (anchors, reading level, topic)
3. Include conversation history
4. Include current user choice

### Models to Use

- **OpenAI**: `gpt-4-turbo` or `gpt-4o` (configurable via env var if desired)
- **Anthropic**: `claude-3-5-sonnet-20241022`

### Error Handling

- Throw descriptive errors on API failures
- Include error context (provider name, error type)
- Don't catch and swallow errors — let them propagate to API route

### Logging

Per project standards:
```typescript
console.info(`[INFO] [${new Date().toISOString()}] [ai] Using provider: ${provider}`);
console.error(`[ERROR] [${new Date().toISOString()}] [ai] Request failed:`, error);
```

## Interfaces

### You Consume

From `$lib/types/index.ts` (Stage 1):
- `LearnerProfile`
- `ConversationTurn`
- `UserChoice`
- `AIResponse`
- `Option`
- `OptionIntent`

### You Expose

```typescript
// From src/lib/ai/provider.ts
export function createProvider(): AIProvider;

// From src/lib/ai/types.ts
export interface AIProvider { ... }
export interface ChatRequest { ... }
```

## Tests Required

Write tests in `src/lib/ai/provider.test.ts`:

- [ ] `createProvider()` returns OpenAI provider when AI_PROVIDER=openai
- [ ] `createProvider()` returns Anthropic provider when AI_PROVIDER=anthropic
- [ ] `createProvider()` throws on invalid AI_PROVIDER
- [ ] Provider parses tool response correctly into AIResponse shape

For API integration tests (optional, manual):
- [ ] OpenAI provider makes successful call and returns structured response
- [ ] Anthropic provider makes successful call and returns structured response

## Files You'll Create/Modify

```
src/lib/ai/
├── provider.ts        # Interface + factory
├── openai.ts          # OpenAI implementation
├── anthropic.ts       # Anthropic implementation
├── types.ts           # ChatRequest, AIProvider interface
├── provider.test.ts   # Unit tests
└── prompts/
    └── companion.md   # System prompt
```

Also update:
- `package.json` (add dependencies)
- `docs/project-state.md`

## Completion Checklist

Before marking this stage complete:
- [ ] All implementation files created
- [ ] Both providers implement the same interface
- [ ] Tool use enforces structured output
- [ ] System prompt created with clear instructions
- [ ] Unit tests written and passing
- [ ] Manual test with real API key successful (at least one provider)
- [ ] Code follows project style conventions
- [ ] Code committed with clear commit messages
- [ ] `project-state.md` updated with:
  - What was implemented
  - How to test manually
  - What's exposed for Stage 4

## On Completion

Update `docs/project-state.md` to reflect current system state, then commit and push your changes to the `stage-2-ai-provider` branch.

---

**Once you understand this stage and have reviewed the project plan, contracts, and current state, begin implementation.**
