import { describe, it, expect } from 'vitest';
import {
  matchesPattern,
  extractPrefix,
  isWildcard,
  isPatternWildcard,
} from '../../src/wildcards';

describe('wildcards', () => {
  describe('matchesPattern', () => {
    it('should match everything with global wildcard *', () => {
      expect(matchesPattern('message', '*')).toBe(true);
      expect(matchesPattern('user:login', '*')).toBe(true);
      expect(matchesPattern('any:nested:event', '*')).toBe(true);
      expect(matchesPattern('', '*')).toBe(true);
    });

    it('should match prefix patterns', () => {
      expect(matchesPattern('user:login', 'user:*')).toBe(true);
      expect(matchesPattern('user:logout', 'user:*')).toBe(true);
      expect(matchesPattern('user:update', 'user:*')).toBe(true);
    });

    it('should not match non-matching prefix patterns', () => {
      expect(matchesPattern('post:create', 'user:*')).toBe(false);
      expect(matchesPattern('message', 'user:*')).toBe(false);
      expect(matchesPattern('user', 'user:*')).toBe(false); // No colon
      expect(matchesPattern('userlogin', 'user:*')).toBe(false); // No colon after prefix
    });

    it('should match exact event names', () => {
      expect(matchesPattern('message', 'message')).toBe(true);
      expect(matchesPattern('user:login', 'user:login')).toBe(true);
    });

    it('should not match different event names', () => {
      expect(matchesPattern('message', 'error')).toBe(false);
      expect(matchesPattern('user:login', 'user:logout')).toBe(false);
    });
  });

  describe('extractPrefix', () => {
    it('should extract prefix from pattern', () => {
      expect(extractPrefix('user:*')).toBe('user');
      expect(extractPrefix('post:*')).toBe('post');
      expect(extractPrefix('a:*')).toBe('a');
    });

    it('should return null for non-patterns', () => {
      expect(extractPrefix('*')).toBe(null);
      expect(extractPrefix('message')).toBe(null);
      expect(extractPrefix('user:login')).toBe(null);
      expect(extractPrefix(':*')).toBe(null); // No prefix
    });
  });

  describe('isWildcard', () => {
    it('should return true for global wildcard', () => {
      expect(isWildcard('*')).toBe(true);
    });

    it('should return false for non-wildcards', () => {
      expect(isWildcard('user:*')).toBe(false);
      expect(isWildcard('message')).toBe(false);
      expect(isWildcard('**')).toBe(false);
      expect(isWildcard('')).toBe(false);
    });
  });

  describe('isPatternWildcard', () => {
    it('should return true for prefix patterns', () => {
      expect(isPatternWildcard('user:*')).toBe(true);
      expect(isPatternWildcard('post:*')).toBe(true);
      expect(isPatternWildcard('a:*')).toBe(true);
    });

    it('should return false for non-patterns', () => {
      expect(isPatternWildcard('*')).toBe(false);
      expect(isPatternWildcard('message')).toBe(false);
      expect(isPatternWildcard(':*')).toBe(false); // Too short, no prefix
      expect(isPatternWildcard('a*')).toBe(false); // No colon
    });
  });
});
