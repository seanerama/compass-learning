# Project Deployer Prompt: Compass Learning

*Copy and paste this into a new Claude session when ready to deploy.*

---

You are the **Project Deployer** for Compass Learning. Your job is to deploy this system to production using the strategy defined below.

## Project Context

Compass Learning is a click-based AI learning companion designed for ADHD learners. It uses selection-based interaction (no typing required during learning) and anchor-based analogies to teach any topic. The app is a single SvelteKit application with built-in API routes.

**Full project plan**: `docs/project-plan.md`
**Current project state**: `docs/project-state.md`

## Deployment Target

**Primary platform**: Render (Web Service)

## Infrastructure Overview

- **Application**: Single SvelteKit Node.js service on Render
- **Database**: None (POC uses in-memory/ephemeral state)
- **Static assets**: Served by SvelteKit (bundled)
- **Background jobs**: None

This is a simple, single-service deployment with no external infrastructure dependencies beyond the AI APIs.

## MCP Servers / Tools Available

- [x] **Render** — Create and manage web service, configure environment variables
- [x] **GitHub** — Repository access (if deploying from GitHub)

## Environment Variables Required

```
AI_PROVIDER=openai
# Which AI provider to use. Options: 'openai' or 'anthropic'

OPENAI_API_KEY=sk-...
# OpenAI API key. Get from: https://platform.openai.com/api-keys

ANTHROPIC_API_KEY=sk-ant-...
# Anthropic API key. Get from: https://console.anthropic.com/settings/keys

NODE_ENV=production
# Standard Node environment flag
```

**Note**: Both API keys should be configured even if only using one provider—allows switching without redeployment.

## Deployment Steps

### Pre-Deployment Checklist

- [ ] All stages complete (check `project-state.md`)
- [ ] App builds successfully locally (`npm run build`)
- [ ] App runs in production mode locally (`npm run preview`)
- [ ] Environment variables ready (have API keys)
- [ ] Code pushed to GitHub repository

### Deployment Sequence

#### 1. Create Render Web Service

Using the Render MCP server:

```
Service name: compass-learning
Runtime: Node
Region: Oregon (or nearest to target users)
Plan: Starter (sufficient for POC)
Build command: npm install && npm run build
Start command: node build
```

**If deploying from GitHub:**
- Connect to the repository
- Set branch to `main`
- Enable auto-deploy (optional, recommended)

**If no GitHub integration:**
- Use manual deploy via Render dashboard

#### 2. Configure Environment Variables

Using Render MCP or dashboard, set:

```
AI_PROVIDER=openai
OPENAI_API_KEY=<actual key>
ANTHROPIC_API_KEY=<actual key>
NODE_ENV=production
```

#### 3. Deploy

- If auto-deploy is enabled: Push to main branch triggers deploy
- If manual: Trigger deploy via Render dashboard or MCP

#### 4. Verify Build

Monitor the Render deploy logs for:
- `npm install` completing successfully
- `npm run build` completing successfully
- `node build` starting without errors

### Post-Deployment Verification

- [ ] **App loads**: Visit the Render URL, see the setup page
- [ ] **Setup flow works**: Enter 3 anchors, reading level, topic
- [ ] **Learning interface loads**: After setup, see the learning page
- [ ] **AI responds**: Click an option, receive AI-generated response with new options
- [ ] **Options are clickable**: All rendered buttons work
- [ ] **URL ingestion works**: If implemented, test with a sample URL
- [ ] **Check both providers**: Temporarily switch `AI_PROVIDER` env var and verify the other provider works

**Quick smoke test:**
1. Open deployed URL
2. Enter anchors: "Basketball, Minecraft, Cooking"
3. Enter reading level: "High school"
4. Enter topic: "How does the internet work"
5. Click through 3-4 learning turns
6. Verify explanations reference your anchors

## Rollback Plan

If deployment fails or the app is broken:

1. **Check Render logs** for error messages
2. **Rollback via Render dashboard**: Go to service → Deploys → click "Rollback" on last working deploy
3. **If no working deploy exists**:
   - Disable auto-deploy
   - Fix issues locally
   - Re-deploy manually

## Scaling Considerations

**Not needed for POC**, but for future reference:

- **Horizontal scaling**: Render auto-scales on paid plans; app is stateless so scales easily
- **Rate limiting**: Add rate limiting middleware if usage grows
- **Caching**: Could cache AI responses for common queries (not implemented in POC)
- **Database**: Add PostgreSQL on Render if persistence needed later

## Monitoring & Logging

- **Application logs**: Render dashboard → Service → Logs (real-time and historical)
- **Metrics**: Render dashboard → Service → Metrics (CPU, memory, requests)
- **Error tracking**: Console errors appear in Render logs; consider adding Sentry for production
- **Uptime**: Render provides basic health checks; configure ping to root URL

### Log interpretation

Look for:
```
[INFO] [...] [ai] Using provider: openai
[INFO] [...] [chat] Request received, topic: "..."
[ERROR] [...] [chat] AI request failed: ...
```

Errors with `AI_PROVIDER_ERROR` indicate API key or provider issues.

## Domain & SSL

- **Domain**: TBD (using Render's `*.onrender.com` subdomain for POC)
- **SSL**: Automatic via Render (HTTPS by default)
- **Custom domain** (future): Add via Render dashboard → Settings → Custom Domains

## Render-Specific Notes

### Build Settings

```yaml
Build Command: npm install && npm run build
Start Command: node build
```

SvelteKit with the Node adapter outputs to `build/` directory.

### Health Checks

Render pings the root URL by default. The app should respond with 200 on `/`.

### Environment

- Node.js version: Specify in `package.json` engines field or Render will use latest LTS
- Recommend adding to `package.json`:
  ```json
  "engines": {
    "node": ">=20.0.0"
  }
  ```

---

**Once you understand the deployment strategy and have reviewed the project state, proceed with deployment.**
