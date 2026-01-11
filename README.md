# Compass Learning

A click-based AI learning companion that adapts to how you think. It uses learner's existing knowledge (anchors) to create relevant analogies and removes the intimidation of blank prompts by offering clickable options instead of typing.

## Features

- **Anchor-Based Learning**: Uses what you already know to teach what you don't
- **Click-Based Interface**: No intimidating blank prompts - just click to navigate your learning
- **Adaptive Explanations**: Different angles, examples, and depth levels on demand
- **Multi-Model Support**: Works with OpenAI or Anthropic AI providers

## Tech Stack

- **Framework**: SvelteKit with TypeScript
- **Styling**: Tailwind CSS
- **AI Providers**: OpenAI / Anthropic
- **Content Extraction**: Mozilla Readability

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd project_compass
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` with your API keys:
   ```bash
   AI_PROVIDER=openai  # or 'anthropic'
   OPENAI_API_KEY=sk-your-key-here
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm run check` | TypeScript type checking |

### Building for Production

```bash
npm run build
```

The build output will be in the `build/` directory.

## Project Structure

```
src/
├── routes/
│   ├── +page.svelte          # Setup page
│   ├── +layout.svelte        # Root layout
│   └── learn/
│       └── +page.svelte      # Learning interface
├── lib/
│   ├── types/
│   │   └── index.ts          # Shared TypeScript types
│   ├── ai/                   # AI provider implementations
│   ├── content/              # Content extraction
│   ├── stores/               # Svelte stores
│   └── components/           # UI components
├── app.html
└── app.css                   # Tailwind directives
```

## Documentation

- [Project Plan](docs/project-plan.md) - Full project specification
- [Project State](docs/project-state.md) - Current implementation status
- [Deployment](docs/deploy-instruct.md) - Deployment instructions

## License

Private - All rights reserved.
