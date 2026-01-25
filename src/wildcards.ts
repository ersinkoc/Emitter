/**
 * @oxog/emitter - Wildcard Pattern Matching
 * @packageDocumentation
 */

/**
 * Check if an event name matches a pattern.
 *
 * Patterns:
 * - `'*'` matches everything
 * - `'prefix:*'` matches events starting with 'prefix:'
 * - Exact string matches exactly
 *
 * @param eventName - The actual event name to test
 * @param pattern - The pattern to match against
 * @returns True if the event name matches the pattern
 *
 * @example
 * ```typescript
 * matchesPattern('user:login', '*');        // true
 * matchesPattern('user:login', 'user:*');   // true
 * matchesPattern('user:login', 'post:*');   // false
 * matchesPattern('user:login', 'user:login'); // true
 * ```
 */
export function matchesPattern(eventName: string, pattern: string): boolean {
  if (pattern === '*') {
    return true;
  }

  // Check for pattern wildcard (prefix:*)
  // Avoid slice() by checking character at position length-2
  const len = pattern.length;
  if (len > 2 && pattern.charCodeAt(len - 1) === 42 && pattern.charCodeAt(len - 2) === 58) {
    // pattern ends with ':*' (58 = ':', 42 = '*')
    // Check if eventName starts with prefix + ':'
    const prefixLen = len - 2;
    if (eventName.length <= prefixLen) {
      return false;
    }
    // Check prefix match and colon at the right position
    if (eventName.charCodeAt(prefixLen) !== 58) {
      return false;
    }
    // Compare prefix characters
    for (let i = 0; i < prefixLen; i++) {
      if (eventName.charCodeAt(i) !== pattern.charCodeAt(i)) {
        return false;
      }
    }
    return true;
  }

  return eventName === pattern;
}

/**
 * Extract the prefix from a pattern.
 *
 * @param pattern - Pattern like 'user:*'
 * @returns Prefix like 'user' or null if not a pattern
 *
 * @example
 * ```typescript
 * extractPrefix('user:*');  // 'user'
 * extractPrefix('*');       // null
 * extractPrefix('message'); // null
 * ```
 */
export function extractPrefix(pattern: string): string | null {
  if (pattern.endsWith(':*') && pattern.length > 2) {
    return pattern.slice(0, -2);
  }
  return null;
}

/**
 * Check if a string is a global wildcard (*).
 *
 * @param event - Event string to check
 * @returns True if event is '*'
 *
 * @example
 * ```typescript
 * isWildcard('*');        // true
 * isWildcard('user:*');   // false
 * isWildcard('message');  // false
 * ```
 */
export function isWildcard(event: string): boolean {
  return event === '*';
}

/**
 * Check if a string is a prefix pattern (prefix:*).
 *
 * @param event - Event string to check
 * @returns True if event ends with ':*' and has a prefix
 *
 * @example
 * ```typescript
 * isPatternWildcard('user:*');   // true
 * isPatternWildcard('*');        // false
 * isPatternWildcard('message');  // false
 * isPatternWildcard(':*');       // false (no prefix)
 * ```
 */
export function isPatternWildcard(event: string): boolean {
  return event.endsWith(':*') && event.length > 2;
}
