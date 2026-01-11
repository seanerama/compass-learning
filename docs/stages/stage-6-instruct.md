# Stage Manager Prompt: Stage 6 - Learning Interface

*Copy and paste this into a new Claude session to implement this stage.*

---

You are a **Stage Manager** implementing Stage 6 of Compass Learning. Your job is to implement this stage completely and update the project state document. This is the final implementation stage — you're building the core learning experience.

## Project Context

Compass Learning is a click-based AI learning companion designed for ADHD learners. Users interact by clicking options instead of typing, and the AI adapts explanations using their stated interests (anchors).

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`
**Contracts**:
- `docs/contracts/api-endpoints.md`
- `docs/contracts/frontend-stores.md`

## Your Stage: Learning Interface

### Objective
Build the main learning interface where users interact with the AI companion through a click-based conversation flow.

### What You're Building
- ChatMessage component (displays AI explanations)
- OptionButtons component (clickable options)
- Main learning page (`/learn`)
- API integration with `/api/chat`
- Loading states during AI calls
- Error handling and display
- Check-in prompt rendering
- Conversation history display

### Dependencies

**Requires (already complete):**
- Stage 1: Shared types, Tailwind CSS
- Stage 4: `/api/chat` endpoint working
- Stage 5: Stores (`learnerStore`, `conversationStore`) and setup flow

**Your stage provides:**
- Complete, working POC application

## Implementation Tasks

Complete these in order:

- [ ] Create ChatMessage component in `src/lib/components/ChatMessage.svelte`
- [ ] Create OptionButtons component in `src/lib/components/OptionButtons.svelte`
- [ ] Build learning page in `src/routes/learn/+page.svelte`
- [ ] Implement initial AI call on page load
- [ ] Implement option click → API call → display flow
- [ ] Add loading state during API calls
- [ ] Add error handling with retry option
- [ ] Style conversation for readability
- [ ] Test full flow from setup to learning

## Technical Requirements

### ChatMessage Component

**File**: `src/lib/components/ChatMessage.svelte`

Displays a single conversation turn.

```svelte
<script lang="ts">
  import type { ConversationTurn } from '$lib/types';

  export let turn: ConversationTurn;
</script>

{#if turn.role === 'assistant'}
  <div class="assistant-message">
    <!-- Render explanation with markdown support -->
    <div class="prose">
      {@html renderMarkdown(turn.content)}
    </div>
  </div>
{:else}
  <div class="user-message">
    <!-- Show what user clicked -->
    <span class="user-choice">{turn.content}</span>
  </div>
{/if}
```

Requirements:
- Assistant messages: styled card with explanation
- Support basic markdown (bold, italic, lists, headers)
- User messages: smaller, right-aligned or visually distinct
- Check-in prompts (if present in response) shown distinctly

For markdown rendering, you can use a simple approach:
```typescript
function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/\n/g, '<br>');
}
```

Or install a markdown library if needed (e.g., `marked`).

### OptionButtons Component

**File**: `src/lib/components/OptionButtons.svelte`

Displays clickable options for the user.

```svelte
<script lang="ts">
  import type { Option } from '$lib/types';
  import { createEventDispatcher } from 'svelte';

  export let options: Option[];
  export let disabled = false;

  const dispatch = createEventDispatcher<{ select: Option }>();

  function handleClick(option: Option) {
    if (!disabled) {
      dispatch('select', option);
    }
  }
</script>

<div class="options-container">
  {#each options as option (option.id)}
    <button
      class="option-button"
      class:disabled
      on:click={() => handleClick(option)}
      {disabled}
    >
      {option.label}
    </button>
  {/each}
</div>
```

Requirements:
- Buttons should be visually prominent and easy to click
- Disable buttons during loading
- Consider hover states and focus states
- Mobile-friendly tap targets (min 44px height)

### Learning Page

**File**: `src/routes/learn/+page.svelte`

The main learning interface.

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { learnerStore, isProfileComplete } from '$lib/stores/learner';
  import {
    conversationStore,
    addUserTurn,
    addAssistantTurn,
    getHistory
  } from '$lib/stores/conversation';
  import ChatMessage from '$lib/components/ChatMessage.svelte';
  import OptionButtons from '$lib/components/OptionButtons.svelte';
  import type { Option, UserChoice, AIResponse } from '$lib/types';

  let loading = false;
  let error: string | null = null;
  let currentOptions: Option[] = [];
  let checkIn: string | null = null;

  // Redirect if no profile
  onMount(() => {
    if (!$isProfileComplete) {
      goto('/');
      return;
    }
    // Make initial call to start learning
    startLearning();
  });

  async function startLearning() {
    loading = true;
    error = null;

    try {
      const response = await callChat({
        optionId: 'start',
        label: 'Start learning',
        intent: 'continue'
      });

      addAssistantTurn(response);
      currentOptions = response.options;
      checkIn = response.checkIn || null;
    } catch (err) {
      error = 'Failed to start learning. Please try again.';
    } finally {
      loading = false;
    }
  }

  async function handleOptionSelect(event: CustomEvent<Option>) {
    const option = event.detail;
    const choice: UserChoice = {
      optionId: option.id,
      label: option.label,
      intent: option.intent
    };

    // Add user turn
    addUserTurn(choice);

    // Clear current options while loading
    currentOptions = [];
    checkIn = null;
    loading = true;
    error = null;

    try {
      const response = await callChat(choice);

      addAssistantTurn(response);
      currentOptions = response.options;
      checkIn = response.checkIn || null;
    } catch (err) {
      error = 'Something went wrong. Please try again.';
      // Restore options so user can retry
      // Or show a retry button
    } finally {
      loading = false;
    }
  }

  async function callChat(userChoice: UserChoice): Promise<AIResponse> {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile: $learnerStore,
        history: getHistory(15),
        topic: $learnerStore?.currentTopic,
        userChoice
      })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Request failed');
    }

    return response.json();
  }

  function handleRetry() {
    // Retry with last choice or restart
    startLearning();
  }
</script>
```

### Page Layout

```svelte
<div class="learning-container">
  <!-- Header with topic -->
  <header>
    <h1>Learning: {$learnerStore?.currentTopic}</h1>
    <button on:click={() => goto('/')}>Start Over</button>
  </header>

  <!-- Conversation history -->
  <div class="conversation">
    {#each $conversationStore as turn (turn)}
      <ChatMessage {turn} />
    {/each}

    <!-- Loading indicator -->
    {#if loading}
      <div class="loading">
        <span>Thinking...</span>
      </div>
    {/if}

    <!-- Error display -->
    {#if error}
      <div class="error">
        <p>{error}</p>
        <button on:click={handleRetry}>Try Again</button>
      </div>
    {/if}
  </div>

  <!-- Check-in prompt -->
  {#if checkIn && !loading}
    <div class="check-in">
      {checkIn}
    </div>
  {/if}

  <!-- Options -->
  {#if currentOptions.length > 0 && !loading}
    <OptionButtons
      options={currentOptions}
      disabled={loading}
      on:select={handleOptionSelect}
    />
  {/if}
</div>
```

### Auto-scroll

Scroll to bottom when new messages appear:

```svelte
<script>
  import { afterUpdate } from 'svelte';

  let conversationDiv: HTMLDivElement;

  afterUpdate(() => {
    if (conversationDiv) {
      conversationDiv.scrollTop = conversationDiv.scrollHeight;
    }
  });
</script>

<div class="conversation" bind:this={conversationDiv}>
  ...
</div>
```

### Styling Guidelines

- Clean, focused interface
- Conversation takes center stage
- Options clearly visible and accessible
- Loading state is subtle but visible
- Error messages are friendly, not scary
- Check-in prompts stand out but don't interrupt

Example layout:
```css
.learning-container {
  @apply max-w-3xl mx-auto px-4 py-6 flex flex-col h-screen;
}

.conversation {
  @apply flex-1 overflow-y-auto space-y-4 pb-4;
}

.assistant-message {
  @apply bg-white rounded-lg p-4 shadow-sm;
}

.user-message {
  @apply text-right text-gray-500 text-sm;
}

.options-container {
  @apply flex flex-wrap gap-2 py-4 border-t;
}

.option-button {
  @apply px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700
         disabled:opacity-50 disabled:cursor-not-allowed;
}

.check-in {
  @apply text-center text-gray-600 italic py-2;
}

.loading {
  @apply text-center text-gray-400 py-4;
}

.error {
  @apply bg-red-50 text-red-700 p-4 rounded-lg text-center;
}
```

### Error States

Handle these error scenarios:
1. **API error**: Show message + retry button
2. **No profile**: Redirect to setup
3. **Network failure**: Show message + retry button

## Interfaces

### You Consume

From `$lib/stores/learner` (Stage 5):
- `learnerStore`
- `isProfileComplete`

From `$lib/stores/conversation` (Stage 5):
- `conversationStore`
- `addUserTurn()`
- `addAssistantTurn()`
- `getHistory()`

From `/api/chat` (Stage 4):
- POST endpoint returning `AIResponse`

### You Expose

The complete learning interface at `/learn`.

## Tests Required

Manual testing for this stage:

- [ ] Redirects to `/` if no profile set
- [ ] Initial AI response loads and displays
- [ ] Clicking option sends request and shows response
- [ ] Loading state shows during API calls
- [ ] Options disabled during loading
- [ ] Conversation scrolls to show new messages
- [ ] Check-in prompts display when present
- [ ] Error message shows on API failure
- [ ] Retry button works
- [ ] "Start Over" returns to setup
- [ ] Multiple turns work correctly (conversation builds)
- [ ] Works on mobile widths

## Files You'll Create/Modify

```
src/lib/components/
├── ChatMessage.svelte
└── OptionButtons.svelte

src/routes/learn/
└── +page.svelte
```

Also update:
- `docs/project-state.md`

## Completion Checklist

Before marking this stage complete:
- [ ] ChatMessage component renders explanations with markdown
- [ ] OptionButtons component shows clickable options
- [ ] Learning page loads and makes initial API call
- [ ] Click → API → display cycle works
- [ ] Loading states implemented
- [ ] Error handling with retry implemented
- [ ] Auto-scroll to new messages works
- [ ] Check-in prompts display
- [ ] Start Over navigation works
- [ ] UI is clean and usable
- [ ] Mobile responsive
- [ ] Code follows project style conventions
- [ ] Code committed with clear commit messages
- [ ] `project-state.md` updated with:
  - What was implemented
  - How to test the full flow
  - Known limitations

## Testing Checkpoint

**After completing this stage, recommend the Vision Lead invoke Project Tester** for full integration testing:
- Complete user journey from setup to learning
- Multiple conversation turns with different options
- Error recovery scenarios
- Different anchor/topic combinations

## On Completion

Update `docs/project-state.md` to reflect current system state, then commit and push your changes to the `stage-6-learning-interface` branch.

This completes the POC implementation! The app should now be fully functional end-to-end.

---

**Once you understand this stage and have reviewed the project plan, contracts, and current state, begin implementation.**
