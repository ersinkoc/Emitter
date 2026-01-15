/**
 * @oxog/emitter - Type-safe Event Emitter
 *
 * A lightweight, fully-typed event emitter with wildcard support,
 * async emit, and configurable error handling.
 *
 * @packageDocumentation
 */

// Main exports
export { Emitter, createEmitter } from './emitter';

// Type exports
export type {
  // Core types
  EventMap,
  EventHandler,
  Unsubscribe,
  MaybePromise,
  // Emitter types
  EmitterOptions,
  EmitterInstance,
  EmitterLogger,
  ErrorHandling,
  Handler,
  WildcardHandler,
  PatternHandler,
} from './types';
