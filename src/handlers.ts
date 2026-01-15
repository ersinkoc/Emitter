/**
 * @oxog/emitter - Handler Storage
 * @packageDocumentation
 */

import type { WildcardHandler, PatternHandler, AnyFunction } from './types';
import { isWildcard, isPatternWildcard, extractPrefix, matchesPattern } from './wildcards';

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
export class HandlerStore {
  /** Regular event handlers (event -> handlers) */
  private handlers = new Map<string, AnyFunction[]>();

  /** Global wildcard (*) handlers */
  private wildcardHandlers: WildcardHandler[] = [];

  /** Pattern handlers (prefix -> handlers) */
  private patternHandlers = new Map<string, PatternHandler[]>();

  /** Maps original handlers to their once wrappers */
  private onceWrappers = new WeakMap<AnyFunction, AnyFunction>();

  /**
   * Add a handler to the store.
   *
   * @param event - Event name or pattern
   * @param handler - Handler function
   * @param prepend - Add to beginning if true
   *
   * @example
   * ```typescript
   * store.add('message', handler);
   * store.add('message', priorityHandler, true); // prepend
   * ```
   */
  add(event: string, handler: AnyFunction, prepend = false): void {
    if (isWildcard(event)) {
      if (prepend) {
        this.wildcardHandlers.unshift(handler as WildcardHandler);
      } else {
        this.wildcardHandlers.push(handler as WildcardHandler);
      }
      return;
    }

    if (isPatternWildcard(event)) {
      const prefix = extractPrefix(event);
      if (prefix) {
        const existing = this.patternHandlers.get(prefix) ?? [];
        if (prepend) {
          existing.unshift(handler as PatternHandler);
        } else {
          existing.push(handler as PatternHandler);
        }
        this.patternHandlers.set(prefix, existing);
      }
      return;
    }

    // Regular event
    const existing = this.handlers.get(event) ?? [];
    if (prepend) {
      existing.unshift(handler);
    } else {
      existing.push(handler);
    }
    this.handlers.set(event, existing);
  }

  /**
   * Add a once wrapper mapping.
   *
   * @param original - Original handler
   * @param wrapper - Wrapped handler
   */
  addOnceWrapper(original: AnyFunction, wrapper: AnyFunction): void {
    this.onceWrappers.set(original, wrapper);
  }

  /**
   * Get the once wrapper for a handler.
   *
   * @param original - Original handler
   * @returns The wrapper or undefined
   */
  getOnceWrapper(original: AnyFunction): AnyFunction | undefined {
    return this.onceWrappers.get(original);
  }

  /**
   * Remove once wrapper mapping.
   *
   * @param original - Original handler
   */
  removeOnceWrapper(original: AnyFunction): void {
    this.onceWrappers.delete(original);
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
      const index = this.wildcardHandlers.indexOf(handler as WildcardHandler);
      if (index !== -1) {
        this.wildcardHandlers.splice(index, 1);
        return true;
      }
      return false;
    }

    if (isPatternWildcard(event)) {
      const prefix = extractPrefix(event);
      if (prefix) {
        const handlers = this.patternHandlers.get(prefix);
        if (handlers) {
          const index = handlers.indexOf(handler as PatternHandler);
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
      const index = handlers.indexOf(handler);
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
   *
   * @param event - Event name
   * @returns Array of handlers
   */
  get(event: string): AnyFunction[] {
    if (isWildcard(event)) {
      return [...this.wildcardHandlers];
    }

    if (isPatternWildcard(event)) {
      // When isPatternWildcard is true, extractPrefix always returns non-null
      const prefix = extractPrefix(event) as string;
      return [...(this.patternHandlers.get(prefix) ?? [])];
    }

    return [...(this.handlers.get(event) ?? [])];
  }

  /**
   * Get all handlers that should receive an event (including wildcards).
   *
   * @param event - Event name
   * @returns Array of handler entries with metadata
   */
  getMatching(event: string): HandlerEntry[] {
    const result: HandlerEntry[] = [];

    // Regular handlers for this event
    const regularHandlers = this.handlers.get(event) ?? [];
    for (const handler of regularHandlers) {
      result.push({ handler, isWildcard: false });
    }

    // Wildcard handlers
    for (const handler of this.wildcardHandlers) {
      result.push({ handler, isWildcard: true });
    }

    // Pattern handlers that match
    for (const [prefix, handlers] of this.patternHandlers) {
      if (matchesPattern(event, `${prefix}:*`)) {
        for (const handler of handlers) {
          result.push({ handler, isWildcard: false, pattern: `${prefix}:*` });
        }
      }
    }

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
