#!/usr/bin/env node
'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const sessionDir = '/tmp';

try {
  fs.mkdirSync(sessionDir, { recursive: true });
} catch (err) {
  console.error('[pi-npm-auth-test] failed to create session dir', err);
}

// Use exact same session ID as server
const sessionId = '563474a5-4400-4b00-bda1-194bfc504a27';
const sessionFilePath = path.join(sessionDir, `${sessionId}.jsonl`);

const args = [
  '--mode', 'json',
  '--session', sessionFilePath,
  '--continue',  // <-- test with --continue on non-existent session
  '--provider', 'anthropic',
  '--model', 'claude-opus-4-5',
  '--thinking', 'off',
  '-p', 'hi'
];

const spawnOptions = {
  detached: true,
  cwd: '/home/kevin/git/ai-assistant-panels',  // same as server
};

// Debug: print relevant env vars
console.log('[pi-npm-auth-test] env', {
  HOME: process.env.HOME,
  PI_CODING_AGENT_DIR: process.env.PI_CODING_AGENT_DIR,
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ? '(set)' : '(not set)',
  cwd: process.cwd(),
});

// Debug: check if oauth.json is readable
const oauthPath = path.join(process.env.HOME || '', '.pi', 'agent', 'oauth.json');
try {
  const exists = fs.existsSync(oauthPath);
  console.log('[pi-npm-auth-test] oauth.json', { path: oauthPath, exists });
} catch (e) {
  console.log('[pi-npm-auth-test] oauth.json check failed', e.message);
}

console.log('[pi-npm-auth-test] spawn', {
  command: 'pi',
  args,
  spawnOptions,
  sessionFilePath,
});

const child = spawn('pi', args, spawnOptions);
if (child.stdin) {
  child.stdin.end();
}

child.stdout.on('data', (chunk) => {
  process.stdout.write(chunk);
});

child.stderr.on('data', (chunk) => {
  process.stderr.write(chunk);
});

child.on('error', (err) => {
  console.error('[pi-npm-auth-test] spawn error', err);
});

child.on('close', (code, signal) => {
  console.log('[pi-npm-auth-test] exit', { code, signal });
});
