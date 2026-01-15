# @oxog/emitter - Implementation Tasks

## Phase 1: Project Setup

### Task 1.1: Initialize Project Structure
- [x] Create directory structure
- [x] Create SPECIFICATION.md
- [x] Create IMPLEMENTATION.md
- [x] Create TASKS.md

### Task 1.2: Create package.json
- [ ] Set name: `@oxog/emitter`
- [ ] Set version: `1.0.0`
- [ ] Configure scripts (build, test, lint, format)
- [ ] Add dependency: `@oxog/types`
- [ ] Add devDependencies

### Task 1.3: Create TypeScript Configuration
- [ ] Create tsconfig.json with strict mode
- [ ] Create tsup.config.ts for bundling

### Task 1.4: Create Development Configs
- [ ] Create vitest.config.ts with 100% coverage thresholds
- [ ] Create .prettierrc
- [ ] Create eslint.config.js
- [ ] Create .gitignore

---

## Phase 2: Core Implementation

### Task 2.1: Implement src/types.ts
- [ ] Import types from @oxog/types
- [ ] Define ErrorHandling type
- [ ] Define Handler types (Handler, WildcardHandler, PatternHandler)
- [ ] Define EmitterLogger interface
- [ ] Define EmitterOptions interface
- [ ] Define EmitterInstance interface
- [ ] Export DEFAULT_OPTIONS constant
- [ ] Write tests for types

### Task 2.2: Implement src/wildcards.ts
- [ ] Implement matchesPattern()
- [ ] Implement extractPrefix()
- [ ] Implement isWildcard()
- [ ] Implement isPatternWildcard()
- [ ] Write tests for wildcards.test.ts

### Task 2.3: Implement src/handlers.ts
- [ ] Create HandlerStore class
- [ ] Implement handlers Map storage
- [ ] Implement wildcardHandlers Set storage
- [ ] Implement patternHandlers Map storage
- [ ] Implement onceWrappers WeakMap
- [ ] Implement add() method with prepend support
- [ ] Implement addOnceWrapper() method
- [ ] Implement getOnceWrapper() method
- [ ] Implement removeOnceWrapper() method
- [ ] Implement remove() method
- [ ] Implement get() method
- [ ] Implement getMatching() method
- [ ] Implement clear() method
- [ ] Implement count() method
- [ ] Implement events() method
- [ ] Write tests for handlers.test.ts

### Task 2.4: Implement src/errors.ts
- [ ] Define ErrorContext interface
- [ ] Create EmitErrorMarker class
- [ ] Implement handleError() function
- [ ] Write tests for errors.test.ts

### Task 2.5: Implement src/debug.ts
- [ ] Create defaultLogger constant
- [ ] Implement createDebugLogger() function
- [ ] Create DebugMessages object
- [ ] Write tests for debug.test.ts

### Task 2.6: Implement src/async.ts
- [ ] Implement executeHandlersAsync() function
- [ ] Implement executeHandlersSync() function
- [ ] Write tests for async.test.ts

### Task 2.7: Implement src/emitter.ts
- [ ] Create Emitter class
- [ ] Implement constructor with options
- [ ] Implement on() method with overloads
- [ ] Implement once() method with overloads
- [ ] Implement prependListener() method
- [ ] Implement prependOnceListener() method
- [ ] Implement off() method with overloads
- [ ] Implement offAll() method
- [ ] Implement clear() method
- [ ] Implement emit() method
- [ ] Implement emitAsync() method
- [ ] Implement listenerCount() method
- [ ] Implement listeners() method
- [ ] Implement eventNames() method
- [ ] Implement hasListeners() method
- [ ] Implement getMaxListeners() method
- [ ] Implement setMaxListeners() method
- [ ] Implement isDebug() method
- [ ] Implement setDebug() method
- [ ] Implement createEmitter() factory function
- [ ] Write tests for emitter.test.ts

### Task 2.8: Create src/index.ts
- [ ] Export Emitter class
- [ ] Export createEmitter function
- [ ] Re-export types from @oxog/types
- [ ] Export package-specific types

---

## Phase 3: Testing

### Task 3.1: Unit Tests
- [ ] tests/unit/types.test.ts
- [ ] tests/unit/wildcards.test.ts
- [ ] tests/unit/handlers.test.ts
- [ ] tests/unit/errors.test.ts
- [ ] tests/unit/debug.test.ts
- [ ] tests/unit/async.test.ts
- [ ] tests/unit/emitter.test.ts

### Task 3.2: Integration Tests
- [ ] tests/integration/full-usage.test.ts
- [ ] tests/integration/memory-leaks.test.ts
- [ ] tests/integration/edge-cases.test.ts

### Task 3.3: Test Fixtures
- [ ] tests/fixtures/test-events.ts

### Task 3.4: Verify Coverage
- [ ] Run coverage report
- [ ] Ensure 100% line coverage
- [ ] Ensure 100% branch coverage
- [ ] Ensure 100% function coverage

---

## Phase 4: Examples

### Task 4.1: Create Examples
- [ ] examples/01-basic-emitter/
- [ ] examples/02-typed-events/
- [ ] examples/03-subscribe-once/
- [ ] examples/04-wildcard-all/
- [ ] examples/05-wildcard-pattern/
- [ ] examples/06-async-emit/
- [ ] examples/07-error-handling/
- [ ] examples/08-max-listeners/
- [ ] examples/09-listener-inspection/
- [ ] examples/10-prepend-listeners/
- [ ] examples/11-extend-class/
- [ ] examples/12-debug-mode/
- [ ] examples/13-cleanup-patterns/
- [ ] examples/14-configuration/
- [ ] examples/15-real-world-chat/

---

## Phase 5: Documentation

### Task 5.1: Create llms.txt
- [ ] Write concise API summary (< 2000 tokens)
- [ ] Include quick examples
- [ ] List all methods

### Task 5.2: Create README.md
- [ ] Write installation instructions
- [ ] Add usage examples
- [ ] Document all features
- [ ] Add API reference
- [ ] Add comparison table
- [ ] Add badges

---

## Phase 6: CI/CD

### Task 6.1: GitHub Workflows
- [ ] Create .github/workflows/deploy.yml
- [ ] Create .github/workflows/publish.yml

---

## Phase 7: Final Verification

### Task 7.1: Build Verification
- [ ] Run `npm run build`
- [ ] Verify ESM output
- [ ] Verify CJS output
- [ ] Verify type declarations

### Task 7.2: Test Verification
- [ ] Run `npm run test:coverage`
- [ ] Verify 100% coverage
- [ ] All tests passing

### Task 7.3: Package Verification
- [ ] Verify package.json exports
- [ ] Test import in ESM
- [ ] Test require in CJS
- [ ] Check bundle size

---

## Progress Tracking

| Phase | Status | Progress |
|-------|--------|----------|
| Phase 1: Setup | In Progress | 3/4 |
| Phase 2: Implementation | Not Started | 0/8 |
| Phase 3: Testing | Not Started | 0/4 |
| Phase 4: Examples | Not Started | 0/1 |
| Phase 5: Documentation | Not Started | 0/2 |
| Phase 6: CI/CD | Not Started | 0/1 |
| Phase 7: Verification | Not Started | 0/3 |

---

## Notes

- Follow tasks sequentially within each phase
- Write tests alongside implementation
- Maintain 100% coverage at all times
- Document with JSDoc as you implement
