# Stage Manager Prompt: Stage 5 - Frontend Stores & Setup Flow

*Copy and paste this into a new Claude session to implement this stage.*

---

You are a **Stage Manager** implementing Stage 5 of Compass Learning. Your job is to implement this stage completely and update the project state document.

## Project Context

Compass Learning is a click-based AI learning companion designed for ADHD learners. Users first complete a setup flow where they provide their "anchors" (topics they know well), reading level, and what they want to learn. This stage builds that setup experience.

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`
**Contract**: `docs/contracts/frontend-stores.md`

## Your Stage: Frontend Stores & Setup Flow

### Objective
Build the Svelte stores for state management and the complete setup flow UI that collects the learner's profile before they begin learning.

### What You're Building
- Learner profile store (`stores/learner.ts`)
- Conversation history store (`stores/conversation.ts`)
- Landing page with setup flow (`routes/+page.svelte`)
- SetupForm component (`components/SetupForm.svelte`)
- TopicInput component (`components/TopicInput.svelte`)
- Root layout (`routes/+layout.svelte`)
- Navigation to learning page

### Dependencies

**Requires (already complete):**
- Stage 1: Shared types in `$lib/types/index.ts`
- Stage 1: Tailwind CSS configured
- Stage 1: Basic route structure

**Your stage provides (for future stages):**
- `learnerStore` with profile data
- `conversationStore` with history management
- Complete setup flow that populates stores
- Navigation to `/learn` with profile ready

## Implementation Tasks

Complete these in order:

- [ ] Create learner store in `src/lib/stores/learner.ts`
- [ ] Create conversation store in `src/lib/stores/conversation.ts`
- [ ] Create SetupForm component in `src/lib/components/SetupForm.svelte`
- [ ] Create TopicInput component in `src/lib/components/TopicInput.svelte`
- [ ] Update root layout in `src/routes/+layout.svelte`
- [ ] Build landing/setup page in `src/routes/+page.svelte`
- [ ] Implement form validation
- [ ] Implement navigation to `/learn` on completion

## Technical Requirements

### Learner Store

```typescript
// src/lib/stores/learner.ts
import { writable, derived } from 'svelte/store';
import type { LearnerProfile } from '$lib/types';

// Main store
export const learnerStore = writable<LearnerProfile | null>(null);

// Derived: is profile complete?
export const isProfileComplete = derived(
  learnerStore,
  ($learner) => {
    if (!$learner) return false;
    return (
      $learner.anchors.length >= 3 &&
      $learner.readingLevel.trim() !== '' &&
      $learner.currentTopic.trim() !== ''
    );
  }
);

// Helper functions
export function updateLearner(profile: Partial<LearnerProfile>): void {
  learnerStore.update((current) => {
    if (!current) {
      return {
        anchors: [],
        readingLevel: '',
        currentTopic: '',
        ...profile
      };
    }
    return { ...current, ...profile };
  });
}

export function resetLearner(): void {
  learnerStore.set(null);
}
```

### Conversation Store

```typescript
// src/lib/stores/conversation.ts
import { writable, get } from 'svelte/store';
import type { ConversationTurn, UserChoice, AIResponse } from '$lib/types';

const MAX_TURNS = 15;

export const conversationStore = writable<ConversationTurn[]>([]);

export function addUserTurn(choice: UserChoice): void {
  conversationStore.update((history) => {
    const newTurn: ConversationTurn = {
      role: 'user',
      content: choice.label,
      userChoice: choice
    };

    const updated = [...history, newTurn];
    // Keep only last MAX_TURNS
    return updated.slice(-MAX_TURNS);
  });
}

export function addAssistantTurn(response: AIResponse): void {
  conversationStore.update((history) => {
    const newTurn: ConversationTurn = {
      role: 'assistant',
      content: response.explanation,
      options: response.options
    };

    const updated = [...history, newTurn];
    return updated.slice(-MAX_TURNS);
  });
}

export function getHistory(maxTurns = MAX_TURNS): ConversationTurn[] {
  return get(conversationStore).slice(-maxTurns);
}

export function clearConversation(): void {
  conversationStore.set([]);
}
```

### SetupForm Component

**File**: `src/lib/components/SetupForm.svelte`

Requirements:
- Collect at least 3 anchors (things learner knows well)
- Text input for reading level
- Clear labels explaining what anchors are
- Validation: show error if fewer than 3 anchors
- "Add anchor" button with input field
- Display added anchors as removable tags/chips
- Encouraging, friendly tone in copy

UI Flow:
1. Explain what anchors are ("Topics you know really well that we'll use to explain new things")
2. Input field + "Add" button for anchors
3. Display anchors as chips with X to remove
4. Reading level input with examples ("8th grade", "college student", "professional")
5. Validation messages

### TopicInput Component

**File**: `src/lib/components/TopicInput.svelte`

Requirements:
- Text input for topic to learn
- Optional: URL input to learn from a webpage
- "Start Learning" button
- Validation: topic is required

UI Flow:
1. "What do you want to learn about?"
2. Text input for topic
3. Optional expandable section: "Or paste a URL to learn from"
4. Start Learning button (disabled until valid)

### Root Layout

**File**: `src/routes/+layout.svelte`

```svelte
<script>
  import '../app.css';
</script>

<div class="min-h-screen bg-gray-50">
  <slot />
</div>
```

### Landing Page

**File**: `src/routes/+page.svelte`

Multi-step setup flow:
1. **Step 1**: Welcome + anchor collection (SetupForm)
2. **Step 2**: Topic selection (TopicInput)
3. **Complete**: Navigate to `/learn`

Use Svelte reactivity to track current step and form data.

```svelte
<script lang="ts">
  import { goto } from '$app/navigation';
  import SetupForm from '$lib/components/SetupForm.svelte';
  import TopicInput from '$lib/components/TopicInput.svelte';
  import { updateLearner, learnerStore } from '$lib/stores/learner';
  import { clearConversation } from '$lib/stores/conversation';

  let step = 1;
  let anchors: string[] = [];
  let readingLevel = '';
  let topic = '';

  function handleAnchorsComplete(data: { anchors: string[]; readingLevel: string }) {
    anchors = data.anchors;
    readingLevel = data.readingLevel;
    step = 2;
  }

  function handleTopicComplete(data: { topic: string }) {
    topic = data.topic;

    // Update store
    updateLearner({
      anchors,
      readingLevel,
      currentTopic: topic
    });

    // Clear any previous conversation
    clearConversation();

    // Navigate to learning
    goto('/learn');
  }
</script>
```

### Styling Guidelines

Use Tailwind CSS. Aim for:
- Clean, calming design (not overwhelming)
- Clear visual hierarchy
- Adequate whitespace
- Friendly, encouraging feel
- Mobile-responsive

Example classes:
- Container: `max-w-2xl mx-auto px-4 py-8`
- Headings: `text-2xl font-bold text-gray-800`
- Inputs: `w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500`
- Buttons: `px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700`
- Chips: `inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full`

### Copy/Messaging

Keep copy encouraging and non-judgmental:
- "What are some topics you know really well? We'll use these to help explain new concepts."
- "How would you describe your reading level? (e.g., middle school, high school, adult)"
- "What would you like to learn about today?"
- "Great choices! Let's start learning."

## Interfaces

### You Consume

From `$lib/types/index.ts` (Stage 1):
- `LearnerProfile`
- `ConversationTurn`
- `UserChoice`
- `AIResponse`
- `Option`

### You Expose

From `$lib/stores/learner.ts`:
- `learnerStore`
- `isProfileComplete`
- `updateLearner()`
- `resetLearner()`

From `$lib/stores/conversation.ts`:
- `conversationStore`
- `addUserTurn()`
- `addAssistantTurn()`
- `getHistory()`
- `clearConversation()`

## Tests Required

For this stage, manual testing is sufficient:

- [ ] Can add anchors (type + click Add)
- [ ] Cannot proceed with fewer than 3 anchors
- [ ] Can remove anchors by clicking X
- [ ] Can enter reading level
- [ ] Step 2 shows after completing step 1
- [ ] Can enter topic
- [ ] Start Learning button navigates to `/learn`
- [ ] Learner store is populated after completion
- [ ] UI is responsive on mobile widths

## Files You'll Create/Modify

```
src/lib/
├── stores/
│   ├── learner.ts
│   └── conversation.ts
└── components/
    ├── SetupForm.svelte
    └── TopicInput.svelte

src/routes/
├── +page.svelte
└── +layout.svelte

src/app.css (may need minor updates)
```

Also update:
- `docs/project-state.md`

## Completion Checklist

Before marking this stage complete:
- [ ] Learner store implemented with all functions
- [ ] Conversation store implemented with sliding window
- [ ] SetupForm collects anchors (3+ required) and reading level
- [ ] TopicInput collects topic
- [ ] Two-step flow works smoothly
- [ ] Validation prevents proceeding with incomplete data
- [ ] Navigation to `/learn` works
- [ ] Stores are populated correctly
- [ ] UI is clean and responsive
- [ ] Code follows project style conventions
- [ ] Code committed with clear commit messages
- [ ] `project-state.md` updated with:
  - What was implemented
  - How the setup flow works
  - What stores are available for Stage 6

## On Completion

Update `docs/project-state.md` to reflect current system state, then commit and push your changes to the `stage-5-frontend-setup` branch.

---

**Once you understand this stage and have reviewed the project plan, contracts, and current state, begin implementation.**
