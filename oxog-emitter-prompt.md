# Emitter - @oxog NPM Package

## Package Identity

| Field | Value |
|-------|-------|
| **npm** | `@oxog/emitter` |
| **GitHub** | `https://github.com/ersinkoc/emitter` |
| **Website** | `https://emitter.oxog.dev` |
| **Author** | Ersin Koç |
| **License** | MIT |

> NO social media, Discord, email, or external links.

---

## Description

**One-line:** Type-safe event emitter with wildcard support, async emit, and configurable error handling.

`@oxog/emitter` is a lightweight, fully-typed event emitter for the @oxog ecosystem. It provides a familiar EventEmitter-like API with modern TypeScript support, wildcard event patterns (`*`, `prefix:*`), both sync and async emit modes, configurable error handling strategies, and memory leak detection. Works in Node.js and browsers.

---

## @oxog Dependencies

This package uses the following @oxog packages:

### @oxog/types

Provides the core type definitions:
- `EventMap` - Event map interface
- `EventHandler` - Handler function type
- `TypedEventEmitter` - Emitter interface
- `Unsubscribe` - Cleanup function type
- `MaybePromise` - Sync/async return type

```typescript
import type { 
  EventMap, 
  EventHandler, 
  TypedEventEmitter,
  Unsubscribe,
  MaybePromise
} from '@oxog/types';
```

---

## NON-NEGOTIABLE RULES

### 1. DEPENDENCY POLICY

```json
{
  "dependencies": {
    "@oxog/types": "^1.0.0"
  }
}
```

- ONLY `@oxog/*` packages allowed as runtime dependencies
- NO external packages (eventemitter3, mitt, etc.)
- Implement everything from scratch

**Allowed devDependencies:**
```json
{
  "devDependencies": {
    "typescript": "^5.0.0",
    "vitest": "^2.0.0",
    "@vitest/coverage-v8": "^2.0.0",
    "tsup": "^8.0.0",
    "@types/node": "^20.0.0",
    "prettier": "^3.0.0",
    "eslint": "^9.0.0"
  }
}
```

### 2. 100% TEST COVERAGE

- Every line, branch, function tested
- All tests must pass
- Use Vitest
- Thresholds enforced in config

### 3. DEVELOPMENT WORKFLOW

Create these documents FIRST:

1. **SPECIFICATION.md** - Complete spec
2. **IMPLEMENTATION.md** - Architecture
3. **TASKS.md** - Ordered task list

Only then implement code following TASKS.md.

### 4. TYPESCRIPT STRICT MODE

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler"
  }
}
```

### 5. LLM-NATIVE DESIGN

- `llms.txt` file (< 2000 tokens)
- Predictable API naming
- Rich JSDoc with @example
- Minimum 15 examples
- README optimized for LLMs

---

## CORE FEATURES

### 1. createEmitter() Factory

Create a new typed event emitter instance.

```typescript
import { createEmitter } from '@oxog/emitter';

// Define your events
interface MyEvents {
  'user:login': { userId: string; timestamp: number };
  'user:logout': { userId: string };
  'message': string;
  'error': Error;
}

// Create typed emitter
const emitter = createEmitter<MyEvents>();

// Subscribe to events
emitter.on('user:login', (payload) => {
  // payload is typed as { userId: string; timestamp: number }
  console.log(`User ${payload.userId} logged in`);
});

// Emit events
emitter.emit('user:login', { userId: 'user_123', timestamp: Date.now() });
```

### 2. Emitter Class

Extend the Emitter class for custom implementations.

```typescript
import { Emitter } from '@oxog/emitter';

interface ChatEvents {
  'message': { from: string; text: string };
  'typing': { userId: string };
  'join': { userId: string; room: string };
  'leave': { userId: string; room: string };
}

class ChatRoom extends Emitter<ChatEvents> {
  private users = new Set<string>();
  
  join(userId: string, room: string) {
    this.users.add(userId);
    this.emit('join', { userId, room });
  }
  
  leave(userId: string, room: string) {
    this.users.delete(userId);
    this.emit('leave', { userId, room });
  }
  
  sendMessage(from: string, text: string) {
    this.emit('message', { from, text });
  }
}

const chat = new ChatRoom();
chat.on('message', ({ from, text }) => console.log(`${from}: ${text}`));
chat.join('alice', 'general');
chat.sendMessage('alice', 'Hello everyone!');
```

### 3. Event Subscription

Multiple ways to subscribe to events.

```typescript
import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter<MyEvents>();

// Basic subscription (returns unsubscribe function)
const unsubscribe = emitter.on('user:login', (payload) => {
  console.log('User logged in:', payload.userId);
});

// Unsubscribe when done
unsubscribe();

// Subscribe once (auto-unsubscribes after first event)
emitter.once('user:login', (payload) => {
  console.log('First login:', payload.userId);
});

// Remove specific handler
const handler = (payload) => console.log(payload);
emitter.on('message', handler);
emitter.off('message', handler);

// Remove all handlers for an event
emitter.offAll('message');

// Remove all handlers for all events
emitter.clear();
```

### 4. Wildcard Events

Subscribe to multiple events with patterns.

```typescript
import { createEmitter } from '@oxog/emitter';

interface AppEvents {
  'user:login': { userId: string };
  'user:logout': { userId: string };
  'user:update': { userId: string; changes: object };
  'post:create': { postId: string };
  'post:delete': { postId: string };
  'error': Error;
}

const emitter = createEmitter<AppEvents>();

// Wildcard '*' - listen to ALL events
emitter.on('*', (eventName, payload) => {
  console.log(`[${eventName}]`, payload);
});

// Pattern 'prefix:*' - listen to events starting with prefix
emitter.on('user:*', (eventName, payload) => {
  console.log(`User event: ${eventName}`, payload);
});

emitter.on('post:*', (eventName, payload) => {
  console.log(`Post event: ${eventName}`, payload);
});

// Emit events
emitter.emit('user:login', { userId: '123' });
// Logs:
// [user:login] { userId: '123' }
// User event: user:login { userId: '123' }

emitter.emit('post:create', { postId: 'post_456' });
// Logs:
// [post:create] { postId: 'post_456' }
// Post event: post:create { postId: 'post_456' }
```

### 5. Async Event Emission

Wait for all handlers to complete.

```typescript
import { createEmitter } from '@oxog/emitter';

interface TaskEvents {
  'task:start': { taskId: string };
  'task:complete': { taskId: string; result: unknown };
}

const emitter = createEmitter<TaskEvents>();

// Async handler
emitter.on('task:start', async ({ taskId }) => {
  await saveToDatabase(taskId);
  console.log('Saved to DB');
});

emitter.on('task:start', async ({ taskId }) => {
  await notifyUser(taskId);
  console.log('User notified');
});

// Sync emit - fire and forget (handlers run but we don't wait)
emitter.emit('task:start', { taskId: 'task_1' });
console.log('Emitted!'); // Logs immediately, handlers run in background

// Async emit - wait for all handlers to complete
await emitter.emitAsync('task:start', { taskId: 'task_2' });
console.log('All handlers completed!'); // Logs after both handlers finish

// emitAsync returns array of results (if handlers return values)
const results = await emitter.emitAsync('task:complete', { 
  taskId: 'task_2', 
  result: 'success' 
});
```

### 6. Error Handling

Configurable error handling strategies.

```typescript
import { createEmitter } from '@oxog/emitter';

// Strategy 1: 'emit' (default) - emit errors as 'error' event
const emitter1 = createEmitter<MyEvents>({
  errorHandling: 'emit'
});

emitter1.on('error', (error) => {
  console.error('Caught error:', error.message);
});

emitter1.on('message', () => {
  throw new Error('Handler failed!');
});

emitter1.emit('message', 'hello'); // Error emitted to 'error' event

// Strategy 2: 'throw' - re-throw errors
const emitter2 = createEmitter<MyEvents>({
  errorHandling: 'throw'
});

try {
  emitter2.emit('message', 'hello');
} catch (error) {
  console.error('Caught:', error);
}

// Strategy 3: 'silent' - ignore errors
const emitter3 = createEmitter<MyEvents>({
  errorHandling: 'silent'
});

emitter3.emit('message', 'hello'); // Error silently ignored

// Custom error handler
const emitter4 = createEmitter<MyEvents>({
  onError: (error, eventName) => {
    console.error(`Error in ${eventName}:`, error);
    reportToSentry(error);
  }
});
```

### 7. Max Listeners Warning

Memory leak detection with configurable limits.

```typescript
import { createEmitter } from '@oxog/emitter';

// Default: warns after 10 listeners on same event
const emitter = createEmitter<MyEvents>();

// Add many listeners
for (let i = 0; i < 15; i++) {
  emitter.on('message', () => {});
}
// Console warning: Possible memory leak detected. 15 listeners for 'message' event.

// Custom limit
const customEmitter = createEmitter<MyEvents>({
  maxListeners: 50
});

// Disable warning
const noWarnEmitter = createEmitter<MyEvents>({
  maxListeners: 0 // 0 = no limit/warning
});

// Get/set at runtime
emitter.setMaxListeners(20);
const max = emitter.getMaxListeners(); // 20
```

### 8. Listener Inspection

Inspect registered listeners.

```typescript
import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter<MyEvents>();

const handler1 = () => console.log('Handler 1');
const handler2 = () => console.log('Handler 2');

emitter.on('message', handler1);
emitter.on('message', handler2);
emitter.on('error', () => {});

// Count listeners for an event
const count = emitter.listenerCount('message'); // 2

// Get all listeners for an event
const listeners = emitter.listeners('message'); // [handler1, handler2]

// Get all event names with listeners
const events = emitter.eventNames(); // ['message', 'error']

// Check if event has listeners
const hasListeners = emitter.hasListeners('message'); // true
const hasNone = emitter.hasListeners('unknown'); // false
```

### 9. Prepend Listeners

Add listeners to the beginning of the queue.

```typescript
import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter<MyEvents>();

emitter.on('message', () => console.log('First added'));
emitter.on('message', () => console.log('Second added'));

// Prepend - adds to beginning
emitter.prependListener('message', () => console.log('Prepended!'));

// Also works with once
emitter.prependOnceListener('message', () => console.log('Prepended once!'));

emitter.emit('message', 'hello');
// Output:
// Prepended once!
// Prepended!
// First added
// Second added
```

### 10. Emitter Configuration

Full configuration options.

```typescript
import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter<MyEvents>({
  // Error handling strategy
  errorHandling: 'emit', // 'emit' | 'throw' | 'silent'
  
  // Custom error handler (overrides errorHandling)
  onError: (error, eventName) => {
    console.error(`[${eventName}] Error:`, error);
  },
  
  // Max listeners before warning (0 = disabled)
  maxListeners: 10,
  
  // Enable debug logging
  debug: false,
  
  // Custom logger (when debug: true)
  logger: {
    log: console.log,
    warn: console.warn,
    error: console.error
  }
});

// Check if debug mode
const isDebug = emitter.isDebug(); // false

// Enable/disable debug at runtime
emitter.setDebug(true);
```

---

## API DESIGN

### Main Exports

```typescript
// Factory function
export function createEmitter<TEvents extends EventMap = EventMap>(
  options?: EmitterOptions
): EmitterInstance<TEvents>;

// Class for extension
export class Emitter<TEvents extends EventMap = EventMap> 
  implements EmitterInstance<TEvents> {
  constructor(options?: EmitterOptions);
}

// Type re-exports
export type { EventMap, EventHandler, Unsubscribe } from '@oxog/types';
```

### Type Definitions

```typescript
import type { EventMap, Unsubscribe, MaybePromise } from '@oxog/types';

/**
 * Error handling strategy.
 */
export type ErrorHandling = 'emit' | 'throw' | 'silent';

/**
 * Emitter configuration options.
 */
export interface EmitterOptions {
  /** Error handling strategy (default: 'emit') */
  errorHandling?: ErrorHandling;
  
  /** Custom error handler */
  onError?: (error: Error, eventName: string) => void;
  
  /** Max listeners before warning (default: 10, 0 = disabled) */
  maxListeners?: number;
  
  /** Enable debug logging */
  debug?: boolean;
  
  /** Custom logger for debug mode */
  logger?: EmitterLogger;
}

/**
 * Logger interface for debug mode.
 */
export interface EmitterLogger {
  log(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

/**
 * Handler for regular events.
 */
export type Handler<T> = (payload: T) => MaybePromise<unknown>;

/**
 * Handler for wildcard events.
 */
export type WildcardHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

/**
 * Handler for pattern events (prefix:*).
 */
export type PatternHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

/**
 * Emitter instance interface.
 */
export interface EmitterInstance<TEvents extends EventMap> {
  // Subscribe
  on<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  on(event: '*', handler: WildcardHandler): Unsubscribe;
  on(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  
  // Subscribe once
  once<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  once(event: '*', handler: WildcardHandler): Unsubscribe;
  once(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  
  // Prepend subscribe
  prependListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  prependOnceListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  
  // Unsubscribe
  off<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void;
  off(event: '*', handler: WildcardHandler): void;
  off(event: `${string}:*`, handler: PatternHandler): void;
  offAll<K extends keyof TEvents>(event?: K): void;
  clear(): void;
  
  // Emit
  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void;
  emitAsync<K extends keyof TEvents>(event: K, payload: TEvents[K]): Promise<unknown[]>;
  
  // Inspection
  listenerCount<K extends keyof TEvents>(event: K): number;
  listeners<K extends keyof TEvents>(event: K): Handler<TEvents[K]>[];
  eventNames(): (keyof TEvents | '*' | string)[];
  hasListeners<K extends keyof TEvents>(event: K): boolean;
  
  // Configuration
  getMaxListeners(): number;
  setMaxListeners(n: number): this;
  isDebug(): boolean;
  setDebug(enabled: boolean): this;
}

/**
 * Internal event for errors.
 */
export interface EmitterErrorEvent {
  error: Error;
  eventName: string;
}
```

---

## INTERNAL ARCHITECTURE

### Core Modules

```
src/
├── index.ts           # Public exports
├── emitter.ts         # Emitter class implementation
├── handlers.ts        # Handler storage & management
├── wildcards.ts       # Wildcard & pattern matching
├── async.ts           # Async emit implementation
├── errors.ts          # Error handling strategies
├── debug.ts           # Debug logging
└── types.ts           # Internal types
```

### Handler Storage

```typescript
// Internal handler storage structure
class HandlerStore<TEvents extends EventMap> {
  // Regular event handlers
  private handlers: Map<keyof TEvents, Set<Handler<any>>>;
  
  // Wildcard handler (*)
  private wildcardHandlers: Set<WildcardHandler>;
  
  // Pattern handlers (prefix:*)
  private patternHandlers: Map<string, Set<PatternHandler>>;
  
  // Once wrappers (track for cleanup)
  private onceWrappers: WeakMap<Function, Function>;
  
  add(event: string, handler: Function, prepend?: boolean): void;
  remove(event: string, handler: Function): boolean;
  get(event: string): Function[];
  getMatching(event: string): Function[]; // Includes wildcards
  clear(event?: string): void;
  count(event: string): number;
  events(): string[];
}
```

### Wildcard Matching

```typescript
// Pattern matching for wildcard events
function matchesPattern(eventName: string, pattern: string): boolean {
  if (pattern === '*') return true;
  if (pattern.endsWith(':*')) {
    const prefix = pattern.slice(0, -2);
    return eventName.startsWith(prefix + ':');
  }
  return eventName === pattern;
}

// Get all handlers that should receive an event
function getMatchingHandlers(event: string, store: HandlerStore): Function[] {
  return [
    ...store.get(event),           // Exact match
    ...store.wildcardHandlers,      // * handlers
    ...store.getPatternMatches(event) // prefix:* handlers
  ];
}
```

---

## TECHNICAL REQUIREMENTS

| Requirement | Value |
|-------------|-------|
| Runtime | Universal (Node.js + Browser) |
| Module Format | ESM + CJS |
| Node.js | >= 18 |
| TypeScript | >= 5.0 |
| Bundle (core) | < 2KB gzipped |
| Bundle (all) | < 3KB gzipped |

---

## PROJECT STRUCTURE

```
emitter/
├── .github/workflows/
│   ├── deploy.yml
│   └── publish.yml
├── src/
│   ├── index.ts
│   ├── emitter.ts
│   ├── handlers.ts
│   ├── wildcards.ts
│   ├── async.ts
│   ├── errors.ts
│   ├── debug.ts
│   └── types.ts
├── tests/
│   ├── unit/
│   │   ├── emitter.test.ts
│   │   ├── handlers.test.ts
│   │   ├── wildcards.test.ts
│   │   ├── async.test.ts
│   │   ├── errors.test.ts
│   │   └── debug.test.ts
│   ├── integration/
│   │   ├── full-usage.test.ts
│   │   ├── memory-leaks.test.ts
│   │   └── edge-cases.test.ts
│   └── fixtures/
│       └── test-events.ts
├── examples/
│   ├── 01-basic-emitter/
│   ├── 02-typed-events/
│   ├── 03-subscribe-once/
│   ├── 04-wildcard-all/
│   ├── 05-wildcard-pattern/
│   ├── 06-async-emit/
│   ├── 07-error-handling/
│   ├── 08-max-listeners/
│   ├── 09-listener-inspection/
│   ├── 10-prepend-listeners/
│   ├── 11-extend-class/
│   ├── 12-debug-mode/
│   ├── 13-cleanup-patterns/
│   ├── 14-configuration/
│   └── 15-real-world-chat/
├── website/
│   ├── public/CNAME
│   └── src/
├── llms.txt
├── SPECIFICATION.md
├── IMPLEMENTATION.md
├── TASKS.md
├── README.md
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vitest.config.ts
├── .prettierrc
├── eslint.config.js
└── .gitignore
```

---

## GITHUB WORKFLOWS

### deploy.yml (Website)

```yaml
name: Deploy Website

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run build
      - working-directory: ./website
        run: npm ci && npm run build
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: './website/dist'
  
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/deploy-pages@v4
        id: deployment
```

### publish.yml (npm)

```yaml
name: Publish to npm

on:
  push:
    tags: ['v*']

permissions:
  contents: read
  id-token: write

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run build
      - run: npm publish --provenance --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## WEBSITE REQUIREMENTS

- React 19 + Vite 6 + Tailwind CSS v4
- @oxog/codeshine for syntax highlighting (or Shiki if not ready)
- shadcn/ui components
- Lucide React icons
- JetBrains Mono + Inter fonts
- CNAME: emitter.oxog.dev
- Footer: "Made with ❤️ by Ersin KOÇ"
- GitHub link only (no social media)

### Pages

1. **Home** - Overview, quick start, key features
2. **Getting Started** - Installation, basic usage
3. **Subscribing** - on, once, off, clear
4. **Emitting** - emit, emitAsync
5. **Wildcards** - *, prefix:* patterns
6. **Error Handling** - Strategies, custom handlers
7. **Configuration** - Options, max listeners
8. **Extending** - Emitter class extension
9. **API Reference** - Full API documentation
10. **Examples** - Interactive examples

---

## COMPARISON WITH OTHER LIBRARIES

| Feature | @oxog/emitter | EventEmitter3 | mitt | nanoevents |
|---------|---------------|---------------|------|------------|
| TypeScript | ✅ Full | ⚠️ Partial | ✅ Full | ✅ Full |
| Wildcards | ✅ *, prefix:* | ❌ | ✅ * only | ❌ |
| Async emit | ✅ emitAsync | ❌ | ❌ | ❌ |
| Error handling | ✅ Configurable | ❌ | ❌ | ❌ |
| Max listeners | ✅ Warning | ❌ | ❌ | ❌ |
| Once | ✅ | ✅ | ❌ | ✅ |
| Prepend | ✅ | ✅ | ❌ | ❌ |
| Dependencies | @oxog/types | 0 | 0 | 0 |
| Size | ~2KB | ~1KB | ~200B | ~200B |

---

## IMPLEMENTATION CHECKLIST

### Before Starting
- [ ] Create SPECIFICATION.md
- [ ] Create IMPLEMENTATION.md
- [ ] Create TASKS.md

### During Implementation
- [ ] Follow TASKS.md sequentially
- [ ] Write tests with each feature
- [ ] Maintain 100% coverage
- [ ] JSDoc on every public API

### Package Completion
- [ ] All tests passing (100%)
- [ ] Coverage at 100%
- [ ] No TypeScript errors
- [ ] Package builds

### LLM-Native Completion
- [ ] llms.txt created (< 2000 tokens)
- [ ] README optimized
- [ ] 15+ examples
- [ ] 8-12 npm keywords

### Website Completion
- [ ] All pages implemented
- [ ] Syntax highlighting integrated
- [ ] Dark/Light theme
- [ ] CNAME configured

### Final
- [ ] `npm run build` succeeds
- [ ] `npm run test:coverage` shows 100%
- [ ] Website builds
- [ ] All examples run

---

## BEGIN IMPLEMENTATION

Start with **SPECIFICATION.md**, then **IMPLEMENTATION.md**, then **TASKS.md**.

Only after all three documents are complete, implement code following TASKS.md sequentially.

**Remember:**
- Production-ready for npm publish
- Only @oxog/types as dependency
- 100% test coverage
- LLM-native design
- Beautiful documentation website
