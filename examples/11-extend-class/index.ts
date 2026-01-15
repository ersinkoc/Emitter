/**
 * Example 11: Extending Emitter Class
 *
 * Shows how to extend Emitter for custom implementations.
 */

import { Emitter } from '@oxog/emitter';

// Define events for a WebSocket-like connection
interface ConnectionEvents {
  'open': void;
  'close': { code: number; reason: string };
  'message': { type: string; data: unknown };
  'error': Error;
}

// Create a custom connection class
class Connection extends Emitter<ConnectionEvents> {
  private connected = false;
  private messageQueue: Array<{ type: string; data: unknown }> = [];

  constructor(private url: string) {
    super({ maxListeners: 100 }); // Pass options to parent
  }

  async connect(): Promise<void> {
    console.log(`Connecting to ${this.url}...`);

    // Simulate connection
    await new Promise((r) => setTimeout(r, 100));

    this.connected = true;
    this.emit('open', undefined);

    // Process queued messages
    while (this.messageQueue.length > 0) {
      const msg = this.messageQueue.shift()!;
      this.emit('message', msg);
    }
  }

  disconnect(code = 1000, reason = 'Normal closure'): void {
    if (!this.connected) return;

    this.connected = false;
    this.emit('close', { code, reason });
  }

  send(type: string, data: unknown): void {
    const message = { type, data };

    if (this.connected) {
      // Simulate receiving response
      setTimeout(() => {
        this.emit('message', { type: `${type}:response`, data: { received: true } });
      }, 50);
    } else {
      this.messageQueue.push(message);
    }
  }

  isConnected(): boolean {
    return this.connected;
  }
}

// Usage
const conn = new Connection('wss://api.example.com');

conn.on('open', () => {
  console.log('Connected!');
});

conn.on('close', ({ code, reason }) => {
  console.log(`Disconnected: ${code} - ${reason}`);
});

conn.on('message', ({ type, data }) => {
  console.log(`Message [${type}]:`, data);
});

conn.on('error', (error) => {
  console.error('Connection error:', error.message);
});

// Use the connection
async function main() {
  // Queue message before connecting
  conn.send('greeting', { text: 'Hello!' });

  await conn.connect();

  // Send while connected
  conn.send('ping', { timestamp: Date.now() });

  // Wait for response
  await new Promise((r) => setTimeout(r, 100));

  conn.disconnect();
}

main();

// Output:
// Connecting to wss://api.example.com...
// Connected!
// Message [greeting]: { text: 'Hello!' }
// Message [ping:response]: { received: true }
// Disconnected: 1000 - Normal closure
