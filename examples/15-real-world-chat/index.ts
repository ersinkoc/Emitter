/**
 * Example 15: Real-World Chat Application
 *
 * A complete example showing @oxog/emitter in a real application.
 */

import { Emitter, createEmitter } from '@oxog/emitter';

// ============================================================
// Type Definitions
// ============================================================

interface User {
  id: string;
  name: string;
  avatar?: string;
}

interface Message {
  id: string;
  userId: string;
  content: string;
  timestamp: number;
}

interface RoomEvents {
  'user:join': { user: User };
  'user:leave': { user: User };
  'user:typing': { userId: string };
  'message:send': Message;
  'message:edit': { messageId: string; content: string };
  'message:delete': { messageId: string };
  'error': Error;
}

// ============================================================
// Chat Room Implementation
// ============================================================

class ChatRoom extends Emitter<RoomEvents> {
  private users = new Map<string, User>();
  private messages: Message[] = [];
  private typingUsers = new Set<string>();

  constructor(public readonly id: string, public readonly name: string) {
    super({
      errorHandling: 'emit',
      maxListeners: 100,
    });
  }

  // User management
  join(user: User): void {
    if (this.users.has(user.id)) return;
    this.users.set(user.id, user);
    this.emit('user:join', { user });
  }

  leave(userId: string): void {
    const user = this.users.get(userId);
    if (!user) return;
    this.users.delete(userId);
    this.typingUsers.delete(userId);
    this.emit('user:leave', { user });
  }

  // Typing indicator
  startTyping(userId: string): void {
    if (!this.users.has(userId)) return;
    if (this.typingUsers.has(userId)) return;
    this.typingUsers.add(userId);
    this.emit('user:typing', { userId });
  }

  stopTyping(userId: string): void {
    this.typingUsers.delete(userId);
  }

  // Message management
  sendMessage(userId: string, content: string): Message | null {
    if (!this.users.has(userId)) return null;

    const message: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      userId,
      content,
      timestamp: Date.now(),
    };

    this.messages.push(message);
    this.stopTyping(userId);
    this.emit('message:send', message);
    return message;
  }

  editMessage(messageId: string, content: string): boolean {
    const message = this.messages.find((m) => m.id === messageId);
    if (!message) return false;
    message.content = content;
    this.emit('message:edit', { messageId, content });
    return true;
  }

  deleteMessage(messageId: string): boolean {
    const index = this.messages.findIndex((m) => m.id === messageId);
    if (index === -1) return false;
    this.messages.splice(index, 1);
    this.emit('message:delete', { messageId });
    return true;
  }

  // Getters
  getUsers(): User[] {
    return [...this.users.values()];
  }

  getMessages(): Message[] {
    return [...this.messages];
  }

  getTypingUsers(): string[] {
    return [...this.typingUsers];
  }
}

// ============================================================
// Application Events
// ============================================================

interface AppEvents {
  'room:create': { room: ChatRoom };
  'room:delete': { roomId: string };
  'notification': { type: 'info' | 'warning' | 'error'; message: string };
}

// ============================================================
// Usage
// ============================================================

// Create application event bus
const appBus = createEmitter<AppEvents>();

// Global logging
appBus.on('*', (eventName, payload) => {
  console.log(`[APP] ${eventName}:`, JSON.stringify(payload).slice(0, 100));
});

// Notification handler
appBus.on('notification', ({ type, message }) => {
  const icon = type === 'info' ? 'i' : type === 'warning' ? '!' : 'x';
  console.log(`[${icon}] ${message}`);
});

// Create a chat room
const room = new ChatRoom('room_1', 'General');

// Room event handlers
room.on('user:join', ({ user }) => {
  console.log(`\n>>> ${user.name} joined the room`);
  appBus.emit('notification', {
    type: 'info',
    message: `${user.name} joined ${room.name}`,
  });
});

room.on('user:leave', ({ user }) => {
  console.log(`\n<<< ${user.name} left the room`);
});

room.on('user:typing', ({ userId }) => {
  const user = room.getUsers().find((u) => u.id === userId);
  console.log(`... ${user?.name} is typing...`);
});

room.on('message:send', (message) => {
  const user = room.getUsers().find((u) => u.id === message.userId);
  console.log(`[${user?.name}]: ${message.content}`);
});

room.on('message:*', (eventName) => {
  console.log(`(Message event: ${eventName})`);
});

// Error handling
room.on('error', (error) => {
  console.error('Room error:', error.message);
  appBus.emit('notification', { type: 'error', message: error.message });
});

// Simulate chat activity
async function simulateChat() {
  console.log('=== Chat Simulation ===\n');

  // Notify room creation
  appBus.emit('room:create', { room });

  // Users join
  const alice: User = { id: 'user_1', name: 'Alice' };
  const bob: User = { id: 'user_2', name: 'Bob' };

  room.join(alice);
  room.join(bob);

  // Simulate conversation
  await delay(100);
  room.startTyping(alice.id);

  await delay(300);
  room.sendMessage(alice.id, 'Hey Bob! How are you?');

  await delay(200);
  room.startTyping(bob.id);

  await delay(400);
  const bobMessage = room.sendMessage(bob.id, "I'm doing great, thanks for asking!");

  await delay(200);
  room.sendMessage(alice.id, 'Glad to hear it!');

  // Edit a message
  await delay(100);
  if (bobMessage) {
    room.editMessage(bobMessage.id, "I'm doing great, thanks! How about you?");
  }

  // User leaves
  await delay(200);
  room.leave(bob.id);

  console.log('\n=== Final State ===');
  console.log('Users in room:', room.getUsers().map((u) => u.name));
  console.log('Message count:', room.getMessages().length);
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

simulateChat();
