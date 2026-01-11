# Contract: Frontend Stores

**Producer**: Stage 5 (Frontend Stores & Setup)
**Consumer**: Stage 6 (Learning Interface)

## Interface

### Learner Store

```typescript
// src/lib/stores/learner.ts

import { writable, derived, type Readable, type Writable } from 'svelte/store';
import type { LearnerProfile } from '$lib/types';

/**
 * Store containing the learner's profile.
 * Populated during setup flow, consumed by learning interface.
 */
export const learnerStore: Writable<LearnerProfile | null>;

/**
 * Derived store that indicates if profile is complete and valid.
 */
export const isProfileComplete: Readable<boolean>;

/**
 * Reset the learner store to initial state.
 */
export function resetLearner(): void;

/**
 * Update the learner profile.
 */
export function updateLearner(profile: Partial<LearnerProfile>): void;
```

### Conversation Store

```typescript
// src/lib/stores/conversation.ts

import { writable, type Writable } from 'svelte/store';
import type { ConversationTurn, UserChoice, AIResponse } from '$lib/types';

/**
 * Store containing conversation history.
 * Implements sliding window (keeps last 15 turns max).
 */
export const conversationStore: Writable<ConversationTurn[]>;

/**
 * Add a user turn to the conversation.
 */
export function addUserTurn(choice: UserChoice): void;

/**
 * Add an assistant turn to the conversation.
 */
export function addAssistantTurn(response: AIResponse): void;

/**
 * Get history for API request (last N turns).
 * @param maxTurns - Maximum turns to return (default: 15)
 */
export function getHistory(maxTurns?: number): ConversationTurn[];

/**
 * Clear all conversation history.
 */
export function clearConversation(): void;
```

---

## Examples

### Using Learner Store

```svelte
<script lang="ts">
  import { learnerStore, isProfileComplete } from '$lib/stores/learner';

  // Read profile
  $: profile = $learnerStore;

  // Check if ready
  $: canStartLearning = $isProfileComplete;
</script>

{#if $learnerStore}
  <p>Learning about: {$learnerStore.currentTopic}</p>
  <p>Your anchors: {$learnerStore.anchors.join(', ')}</p>
{/if}
```

### Using Conversation Store

```svelte
<script lang="ts">
  import {
    conversationStore,
    addUserTurn,
    addAssistantTurn,
    getHistory
  } from '$lib/stores/conversation';
  import type { UserChoice, AIResponse } from '$lib/types';

  async function handleOptionClick(choice: UserChoice) {
    // Add user turn
    addUserTurn(choice);

    // Get history for API
    const history = getHistory(15);

    // Call API...
    const response: AIResponse = await fetchChat(history, choice);

    // Add assistant turn
    addAssistantTurn(response);
  }
</script>

{#each $conversationStore as turn}
  <ChatMessage {turn} />
{/each}
```

### Initializing Stores After Setup

```typescript
// In setup flow, after user completes form:
import { updateLearner } from '$lib/stores/learner';
import { clearConversation } from '$lib/stores/conversation';

function startLearning(formData: SetupFormData) {
  // Set profile
  updateLearner({
    anchors: formData.anchors,
    readingLevel: formData.readingLevel,
    currentTopic: formData.topic
  });

  // Clear any previous conversation
  clearConversation();

  // Navigate to learning page
  goto('/learn');
}
```

---

## Notes

### Sliding Window

The conversation store automatically maintains a sliding window:
- Maximum 15 turns stored
- When adding turn 16, turn 1 is removed
- This keeps API requests within token limits

### Profile Validation

`isProfileComplete` returns `true` when:
- `anchors` has at least 3 items
- `readingLevel` is non-empty
- `currentTopic` is non-empty

### Persistence

**No persistence for POC.** Stores are in-memory only. Refreshing the page loses all state.

### Initial State

| Store | Initial Value |
|-------|---------------|
| `learnerStore` | `null` |
| `conversationStore` | `[]` |

### Type Safety

All store operations are fully typed. TypeScript will catch misuse at compile time.

### Store Subscription Cleanup

Svelte handles subscription cleanup automatically when using `$store` syntax in components.
