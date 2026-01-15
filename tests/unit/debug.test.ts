import { describe, it, expect, vi } from 'vitest';
import { createDebugLogger, DebugMessages, defaultLogger } from '../../src/debug';

describe('debug', () => {
  describe('defaultLogger', () => {
    it('should log with [Emitter] prefix', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      defaultLogger.log('test message');

      expect(consoleSpy).toHaveBeenCalledWith('[Emitter] test message');
      consoleSpy.mockRestore();
    });

    it('should warn with [Emitter] prefix', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      defaultLogger.warn('test warning');

      expect(consoleSpy).toHaveBeenCalledWith('[Emitter] test warning');
      consoleSpy.mockRestore();
    });

    it('should error with [Emitter] prefix', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      defaultLogger.error('test error');

      expect(consoleSpy).toHaveBeenCalledWith('[Emitter] test error');
      consoleSpy.mockRestore();
    });

    it('should pass additional arguments', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      defaultLogger.log('test', 'arg1', 'arg2');

      expect(consoleSpy).toHaveBeenCalledWith('[Emitter] test', 'arg1', 'arg2');
      consoleSpy.mockRestore();
    });
  });

  describe('createDebugLogger', () => {
    it('should return noop logger when disabled', () => {
      const logger = createDebugLogger(false);
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      logger.log('test');
      logger.warn('test');
      logger.error('test');

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should return default logger when enabled', () => {
      const logger = createDebugLogger(true);
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      logger.log('test');

      expect(consoleSpy).toHaveBeenCalledWith('[Emitter] test');
      consoleSpy.mockRestore();
    });

    it('should return custom logger when enabled and provided', () => {
      const customLogger = {
        log: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
      };

      const logger = createDebugLogger(true, customLogger);

      logger.log('test');
      logger.warn('warning');
      logger.error('error');

      expect(customLogger.log).toHaveBeenCalledWith('test');
      expect(customLogger.warn).toHaveBeenCalledWith('warning');
      expect(customLogger.error).toHaveBeenCalledWith('error');
    });

    it('should ignore custom logger when disabled', () => {
      const customLogger = {
        log: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
      };

      const logger = createDebugLogger(false, customLogger);

      logger.log('test');

      expect(customLogger.log).not.toHaveBeenCalled();
    });
  });

  describe('DebugMessages', () => {
    it('should format subscribe message', () => {
      expect(DebugMessages.subscribe('message')).toBe('Subscribed to "message"');
    });

    it('should format unsubscribe message', () => {
      expect(DebugMessages.unsubscribe('message')).toBe('Unsubscribed from "message"');
    });

    it('should format emit message', () => {
      expect(DebugMessages.emit('message')).toBe('Emitting "message"');
    });

    it('should format emitAsync message', () => {
      expect(DebugMessages.emitAsync('message')).toBe('Emitting async "message"');
    });

    it('should format clear message with event', () => {
      expect(DebugMessages.clear('message')).toBe('Cleared handlers for "message"');
    });

    it('should format clear message without event', () => {
      expect(DebugMessages.clear()).toBe('Cleared all handlers');
    });

    it('should format maxListeners warning', () => {
      expect(DebugMessages.maxListeners('message', 15)).toBe(
        'Possible memory leak detected. 15 listeners for "message" event.'
      );
    });
  });
});
