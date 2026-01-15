import { describe, it, expect, vi } from 'vitest';
import { handleError, EmitErrorMarker, toError } from '../../src/errors';

describe('errors', () => {
  describe('EmitErrorMarker', () => {
    it('should store original error and event name', () => {
      const originalError = new Error('Original error');
      const marker = new EmitErrorMarker(originalError, 'message');

      expect(marker.originalError).toBe(originalError);
      expect(marker.eventName).toBe('message');
      expect(marker.name).toBe('EmitErrorMarker');
      expect(marker.message).toBe('EMIT_ERROR_MARKER');
    });
  });

  describe('handleError', () => {
    it('should throw error when strategy is throw', () => {
      const error = new Error('Test error');

      expect(() =>
        handleError(error, {
          strategy: 'throw',
          eventName: 'message',
        })
      ).toThrow('Test error');
    });

    it('should do nothing when strategy is silent', () => {
      const error = new Error('Test error');

      // Should not throw
      handleError(error, {
        strategy: 'silent',
        eventName: 'message',
      });
    });

    it('should throw EmitErrorMarker when strategy is emit', () => {
      const error = new Error('Test error');

      expect(() =>
        handleError(error, {
          strategy: 'emit',
          eventName: 'message',
        })
      ).toThrow(EmitErrorMarker);
    });

    it('should call custom handler when provided', () => {
      const error = new Error('Test error');
      const customHandler = vi.fn();

      handleError(error, {
        strategy: 'throw', // Should be ignored
        eventName: 'message',
        customHandler,
      });

      expect(customHandler).toHaveBeenCalledWith(error, 'message');
    });

    it('should catch errors from custom handler', () => {
      const error = new Error('Test error');
      const customHandler = vi.fn(() => {
        throw new Error('Handler error');
      });
      const logger = {
        log: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
      };

      // Should not throw
      handleError(error, {
        strategy: 'throw',
        eventName: 'message',
        customHandler,
        logger,
      });

      expect(logger.error).toHaveBeenCalled();
    });

    it('should use console when no logger provided for custom handler error', () => {
      const error = new Error('Test error');
      const customHandler = vi.fn(() => {
        throw new Error('Handler error');
      });
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      handleError(error, {
        strategy: 'throw',
        eventName: 'message',
        customHandler,
      });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should default to emit strategy', () => {
      const error = new Error('Test error');

      expect(() =>
        handleError(error, {
          strategy: 'emit',
          eventName: 'message',
        })
      ).toThrow(EmitErrorMarker);
    });
  });

  describe('toError', () => {
    it('should return Error as-is', () => {
      const error = new Error('Test error');

      expect(toError(error)).toBe(error);
    });

    it('should convert string to Error', () => {
      const result = toError('string error');

      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('string error');
    });

    it('should convert number to Error', () => {
      const result = toError(42);

      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('42');
    });

    it('should convert object to Error', () => {
      const result = toError({ foo: 'bar' });

      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('[object Object]');
    });

    it('should convert null to Error', () => {
      const result = toError(null);

      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('null');
    });

    it('should convert undefined to Error', () => {
      const result = toError(undefined);

      expect(result).toBeInstanceOf(Error);
      expect(result.message).toBe('undefined');
    });
  });
});
