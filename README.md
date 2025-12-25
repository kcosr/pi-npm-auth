# pi-npm-auth

Reproduces an issue where spawning `pi` CLI fails when run via npm scripts but works when run directly with node.

## Usage

**Works** - run directly with node:
```bash
node pi-npm-auth-test.js
```

**Fails** - run via npm:
```bash
npm run start
```

## Issue
When spawning `pi` CLI from the agent-server running via `npm run start`, it failed with:
```
Model anthropic/claude-opus-4-5 not found
```

Same spawn worked when:
- Running test script directly
- Running server with `node` directly (not via npm)

## Root Cause
npm injects `npm_*` environment variables when running scripts. These interfered with pi's module resolution or configuration loading, preventing it from finding OAuth credentials.

## Fix
Filter out npm environment variables before spawning pi in `piCliChat.ts`:
```typescript
const cleanEnv = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith('npm_')),
);
spawnOptions.env = cleanEnv;
```
