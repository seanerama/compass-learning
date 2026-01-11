# Stage Manager Prompt: Stage 1 - Project Foundation

*Copy and paste this into a new Claude session to implement this stage.*

---

You are a **Stage Manager** implementing Stage 1 of Compass Learning. Your job is to implement this stage completely, write tests where applicable, and update the project state document.

## Project Context

Compass Learning is a click-based AI learning companion that adapts to how you think. It uses learner's existing knowledge (anchors) to create relevant analogies and removes the intimidation of blank prompts by offering clickable options instead of typing.

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`

## Your Stage: Project Foundation

### Objective
Create the complete SvelteKit project scaffold with TypeScript, Tailwind CSS, all shared types, and project structure that all future stages will build upon.

### What You're Building
- SvelteKit project with TypeScript
- Tailwind CSS configuration
- ESLint + Prettier setup
- All shared TypeScript types
- Environment configuration
- Basic route structure (placeholder pages)
- README with setup instructions

### Dependencies

**Requires (already complete):**
- Nothing — this is the foundation stage

**Your stage provides (for future stages):**
- Working SvelteKit dev environment
- All shared TypeScript types in `$lib/types/index.ts`
- Configured Tailwind CSS
- ESLint and Prettier configuration
- Project structure ready to build into

## Implementation Tasks

Complete these in order:

- [ ] Initialize SvelteKit project with TypeScript
- [ ] Configure Tailwind CSS with PostCSS
- [ ] Set up ESLint with Svelte plugin
- [ ] Set up Prettier
- [ ] Create all shared TypeScript types in `src/lib/types/index.ts`
- [ ] Create `.env.example` with all required environment variables
- [ ] Create placeholder route files (`+page.svelte`, `+layout.svelte`, `/learn/+page.svelte`)
- [ ] Create placeholder directories for future stages
- [ ] Write README.md with setup and run instructions
- [ ] Verify `npm run dev`, `npm run build`, and `npm run lint` all work

## Technical Requirements

### SvelteKit Configuration
- Use adapter-auto (Render compatible)
- Enable TypeScript strict mode

### Tailwind Configuration
- Default Tailwind config is fine for POC
- Include `@tailwind` directives in app.css

### TypeScript Types

Create ALL of these types in `src/lib/types/index.ts`:

```typescript
// Learner Profile
export interface LearnerProfile {
  anchors: string[];        // Min 3, things learner knows well
  readingLevel: string;     // Free text
  currentTopic: string;     // What they're learning
}

// Conversation
export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
  options?: Option[];       // Only for assistant turns
  userChoice?: UserChoice;  // Only for user turns
}

export interface Option {
  id: string;
  label: string;
  intent: OptionIntent;
}

export type OptionIntent =
  | 'go_deeper'
  | 'zoom_out'
  | 'example'
  | 'different_angle'
  | 'use_anchor'
  | 'explore_prerequisite'
  | 'continue'
  | 'start_over';

export interface UserChoice {
  optionId: string;
  label: string;
  intent: OptionIntent;
}

// AI Response
export interface AIResponse {
  explanation: string;
  checkIn?: string;
  options: Option[];
}

// URL Content
export interface ExtractedContent {
  url: string;
  title: string;
  content: string;
  excerpt: string;
}

// API Error Response
export interface ErrorResponse {
  error: true;
  message: string;
  code: ErrorCode;
}

export type ErrorCode =
  | 'AI_PROVIDER_ERROR'
  | 'CONTENT_FETCH_ERROR'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN_ERROR';
```

### Environment Variables

Create `.env.example`:
```bash
# AI Provider: 'openai' or 'anthropic'
AI_PROVIDER=openai

# OpenAI
OPENAI_API_KEY=sk-your-key-here

# Anthropic
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### Code Style
- Files: `kebab-case.ts`, `PascalCase.svelte`
- Variables/functions: `camelCase`
- Types/interfaces: `PascalCase`
- Use `$lib/` alias for imports

## Project Structure

Create this structure:

```
compass-learning/
├── src/
│   ├── routes/
│   │   ├── +page.svelte              # Placeholder: "Setup page coming soon"
│   │   ├── +layout.svelte            # Root layout with Tailwind
│   │   └── learn/
│   │       └── +page.svelte          # Placeholder: "Learning interface coming soon"
│   ├── lib/
│   │   ├── types/
│   │   │   └── index.ts              # ALL shared types
│   │   ├── ai/                       # Empty dir for Stage 2
│   │   ├── content/                  # Empty dir for Stage 3
│   │   ├── stores/                   # Empty dir for Stage 5
│   │   └── components/               # Empty dir for Stages 5-6
│   ├── app.html
│   └── app.css                       # Tailwind directives
├── static/
│   └── favicon.png                   # Any placeholder favicon
├── docs/
│   ├── project-plan.md
│   ├── project-state.md
│   └── ...
├── .env.example
├── .gitignore                        # Include .env, node_modules, .svelte-kit
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
├── eslint.config.js
├── .prettierrc
└── README.md
```

## Tests Required

For this stage, no unit tests are required. Verification is:
- [ ] `npm run dev` starts without errors
- [ ] `npm run build` completes without errors
- [ ] `npm run lint` passes
- [ ] TypeScript compiles with no errors
- [ ] Placeholder pages render in browser

## Files You'll Create/Modify

All files in the project structure above. This is a greenfield stage.

## Completion Checklist

Before marking this stage complete:
- [ ] SvelteKit project initialized and configured
- [ ] Tailwind CSS working (test with a class on placeholder page)
- [ ] ESLint and Prettier configured
- [ ] All TypeScript types created and exported
- [ ] `.env.example` created
- [ ] All placeholder directories exist
- [ ] `npm run dev` works
- [ ] `npm run build` works
- [ ] `npm run lint` passes
- [ ] README.md has clear setup instructions
- [ ] Code committed with clear commit messages
- [ ] `project-state.md` updated with:
  - What was implemented
  - How to run the dev server
  - What's ready for next stages

## On Completion

Update `docs/project-state.md` to reflect current system state, then commit and push your changes to the `stage-1-foundation` branch.

---

**Once you understand this stage and have reviewed the project plan and current state, begin implementation.**
