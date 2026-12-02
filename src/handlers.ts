/**
 * @oxog/emitter - Handler Storage
 * @packageDocumentation
 */

import type { AnyFunction } from './types';
import { isWildcard, isPatternWildcard, extractPrefix } from './wildcards';

/**
 * Handler entry with metadata.
 */
export interface HandlerEntry {
  /** The handler function */
  handler: AnyFunction;
  /** Whether this is a wildcard handler */
  isWildcard: boolean;
  /** The pattern prefix (for pattern handlers) */
  pattern?: string;
  /** Priority for ordering (lower = earlier) */
  priority: number;
}

/**
 * Internal handler storage with priority.
 */
interface StoredHandler {
  handler: AnyFunction;
  priority: number;
}

/**
 * Internal handler storage class.
 * Manages regular, wildcard, and pattern handlers.
 *
 * @example
 * ```typescript
 * const store = new HandlerStore();
 * store.add('message', handler);
 * store.add('*', wildcardHandler);
 * store.add('user:*', patternHandler);
 * ```
 */
/**
 * A `once` wrapper keeps a reference to the handler it wraps, so the original
 * handler can be removed with `off()` (same approach as Node's EventEmitter).
 */
export type OnceWrapper = AnyFunction & { listener?: AnyFunction };

/**
 * Index of the most recently added entry for `handler`, matching either the
 * handler itself or a `once` wrapper around it.
 */
function findLastMatch(stored: StoredHandler[], handler: AnyFunction): number {
  for (let i = stored.length - 1; i >= 0; i--) {
    const candidate = stored[i]?.handler as OnceWrapper | undefined;
    if (candidate === handler || candidate?.listener === handler) {
      return i;
    }
  }
  return -1;
}

export class HandlerStore {
  /** Regular event handlers (event -> handlers with priority) */
  private handlers = new Map<string, StoredHandler[]>();

  /** Global wildcard (*) handlers with priority */
  private wildcardHandlers: StoredHandler[] = [];

  /** Pattern handlers (prefix -> handlers with priority) */
  private patternHandlers = new Map<string, StoredHandler[]>();

  /** Maps original handlers to their once wrappers */

  /** Global priority counter for ordering */
  private priorityCounter = 0;

  /** Prepend base priority (negative to come before regular handlers) */
  private prependPriorityCounter = 0;

  /**
   * Add a handler to the store.
   *
   * @param event - Event name or pattern
   * @param handler - Handler function
   * @param prepend - Add to beginning if true (globally, across all handler types)
   *
   * @example
   * ```typescript
   * store.add('message', handler);
   * store.add('message', priorityHandler, true); // prepend
   * ```
   *
   * @returns A token for this registration, for {@link HandlerStore.removeEntry}
   */
  add(event: string, handler: AnyFunction, prepend = false): object {
    // Assign priority: prepended handlers get negative priority (run first)
    const priority = prepend ? --this.prependPriorityCounter : ++this.priorityCounter;
    const stored: StoredHandler = { handler, priority };

    if (isWildcard(event)) {
      this.wildcardHandlers.push(stored);
      return stored;
    }

    if (isPatternWildcard(event)) {
      const prefix = extractPrefix(event);
      // isPatternWildcard guarantees a prefix
      /* v8 ignore else */
      if (prefix) {
        const existing = this.patternHandlers.get(prefix) ?? [];
        existing.push(stored);
        this.patternHandlers.set(prefix, existing);
      }
      return stored;
    }

    // Regular event
    const existing = this.handlers.get(event) ?? [];
    existing.push(stored);
    this.handlers.set(event, existing);
    return stored;
  }

  /**
   * Remove exactly the registration identified by `entry` (the token returned by
   * {@link HandlerStore.add}). Unlike {@link HandlerStore.remove}, this never removes
   * another registration of the same function, and a second call is a no-op.
   *
   * @param event - Event name or pattern the entry was added under
   * @param entry - Token returned by `add()`
   * @returns True if the entry was still registered and has been removed
   */
  removeEntry(event: string, entry: object): boolean {
    if (isWildcard(event)) {
      const index = this.wildcardHandlers.indexOf(entry as StoredHandler);
      if (index === -1) return false;
      this.wildcardHandlers.splice(index, 1);
      return true;
    }

    // isPatternWildcard guarantees a prefix
    const key = isPatternWildcard(event) ? (extractPrefix(event) as string) : event;
    const map = isPatternWildcard(event) ? this.patternHandlers : this.handlers;
    const stored = map.get(key);
    const index = stored ? stored.indexOf(entry as StoredHandler) : -1;
    if (!stored || index === -1) return false;
    stored.splice(index, 1);
    if (stored.length === 0) {
      map.delete(key);
    }
    return true;
  }

  /**
   * Remove a handler from the store.
   *
   * @param event - Event name or pattern
   * @param handler - Handler to remove
   * @returns True if handler was found and removed
   */
  remove(event: string, handler: AnyFunction): boolean {
    if (isWildcard(event)) {
      const index = findLastMatch(this.wildcardHandlers, handler);
      if (index !== -1) {
        this.wildcardHandlers.splice(index, 1);
        return true;
      }
      return false;
    }

    if (isPatternWildcard(event)) {
      const prefix = extractPrefix(event);
      // isPatternWildcard guarantees a prefix
      /* v8 ignore else */
      if (prefix) {
        const handlers = this.patternHandlers.get(prefix);
        if (handlers) {
          const index = findLastMatch(handlers, handler);
          if (index !== -1) {
            handlers.splice(index, 1);
            if (handlers.length === 0) {
              this.patternHandlers.delete(prefix);
            }
            return true;
          }
        }
      }
      return false;
    }

    // Regular event
    const handlers = this.handlers.get(event);
    if (handlers) {
      const index = findLastMatch(handlers, handler);
      if (index !== -1) {
        handlers.splice(index, 1);
        if (handlers.length === 0) {
          this.handlers.delete(event);
        }
        return true;
      }
    }
    return false;
  }

  /**
   * Get all handlers for a specific event (exact match only).
   * Handlers are sorted by priority (prepended handlers first).
   *
   * @param event - Event name
   * @returns Array of handlers
   */
  get(event: string): AnyFunction[] {
    let stored: StoredHandler[];

    if (isWildcard(event)) {
      stored = this.wildcardHandlers;
    } else if (isPatternWildcard(event)) {
      // When isPatternWildcard is true, extractPrefix always returns non-null
      const prefix = extractPrefix(event) as string;
      stored = this.patternHandlers.get(prefix) ?? [];
    } else {
      stored = this.handlers.get(event) ?? [];
    }

    // Sort by priority and return handlers only
    return [...stored].sort((a, b) => a.priority - b.priority).map((s) => s.handler);
  }

  /**
   * Get all handlers that should receive an event (including wildcards).
   * Uses O(1) prefix lookup instead of O(N) iteration over all patterns.
   * Results are sorted by priority (prepended handlers run first).
   *
   * @param event - Event name
   * @returns Array of handler entries with metadata, sorted by priority
   */
  getMatching(event: string): HandlerEntry[] {
    const result: HandlerEntry[] = [];

    // Regular handlers for this event
    const regularHandlers = this.handlers.get(event) ?? [];
    for (const { handler, priority } of regularHandlers) {
      result.push({ handler, isWildcard: false, priority });
    }

    // Wildcard handlers
    for (const { handler, priority } of this.wildcardHandlers) {
      result.push({ handler, isWildcard: true, priority });
    }

    // Pattern handlers - one O(1) lookup per colon in the event name, so a
    // multi-segment pattern matches too: 'a:b:c' checks prefixes 'a' and 'a:b'
    // (patterns 'a:*' and 'a:b:*').
    for (
      let colonIndex = event.indexOf(':');
      colonIndex !== -1;
      colonIndex = event.indexOf(':', colonIndex + 1)
    ) {
      if (colonIndex === 0) continue;
      const prefix = event.slice(0, colonIndex);
      const patternHandlers = this.patternHandlers.get(prefix);
      if (patternHandlers) {
        for (const { handler, priority } of patternHandlers) {
          result.push({ handler, isWildcard: false, pattern: `${prefix}:*`, priority });
        }
      }
    }

    // Sort by priority (lower numbers first - prepended handlers have negative priority)
    result.sort((a, b) => a.priority - b.priority);

    return result;
  }

  /**
   * Clear handlers for an event or all handlers.
   *
   * @param event - Optional event name. If omitted, clears all.
   */
  clear(event?: string): void {
    if (event === undefined) {
      this.handlers.clear();
      this.wildcardHandlers = [];
      this.patternHandlers.clear();
      return;
    }

    if (isWildcard(event)) {
      this.wildcardHandlers = [];
      return;
    }

    if (isPatternWildcard(event)) {
      const prefix = extractPrefix(event);
      // isPatternWildcard guarantees a prefix
      /* v8 ignore else */
      if (prefix) {
        this.patternHandlers.delete(prefix);
      }
      return;
    }

    this.handlers.delete(event);
  }

  /**
   * Count handlers for an event.
   *
   * @param event - Event name
   * @returns Number of handlers
   */
  count(event: string): number {
    if (isWildcard(event)) {
      return this.wildcardHandlers.length;
    }

    if (isPatternWildcard(event)) {
      // When isPatternWildcard is true, extractPrefix always returns non-null
      const prefix = extractPrefix(event) as string;
      return this.patternHandlers.get(prefix)?.length ?? 0;
    }

    return this.handlers.get(event)?.length ?? 0;
  }

  /**
   * Get all event names with handlers.
   *
   * @returns Array of event names
   */
  events(): string[] {
    const result: string[] = [];

    // Regular events
    for (const event of this.handlers.keys()) {
      result.push(event);
    }

    // Wildcard
    if (this.wildcardHandlers.length > 0) {
      result.push('*');
    }

    // Patterns
    for (const prefix of this.patternHandlers.keys()) {
      result.push(`${prefix}:*`);
    }

    return result;
  }
}
