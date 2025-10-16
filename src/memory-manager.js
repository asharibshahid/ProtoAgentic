import fs from 'fs';
import path from 'path';

export class MemoryManager {
  constructor() {
    this.dataDir = './data';
    this.memoryFile = path.join(this.dataDir, 'conversations.json');
    this.maxHistoryLength = parseInt(process.env.MAX_CONVERSATION_HISTORY) || 20;
    
    // Create data directory if it doesn't exist
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    // Load existing conversations
    this.conversations = this.loadConversations();
  }

  loadConversations() {
    try {
      if (fs.existsSync(this.memoryFile)) {
        const data = fs.readFileSync(this.memoryFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading conversations:', error.message);
    }
    return {};
  }

  saveConversations() {
    try {
      fs.writeFileSync(
        this.memoryFile,
        JSON.stringify(this.conversations, null, 2),
        'utf8'
      );
    } catch (error) {
      console.error('Error saving conversations:', error.message);
    }
  }

  getConversation(userId) {
    if (!this.conversations[userId]) {
      this.conversations[userId] = {
        userId: userId,
        userName: null,
        messages: [],
        createdAt: new Date().toISOString(),
        lastMessageAt: new Date().toISOString()
      };
    }
    return this.conversations[userId].messages;
  }

  addMessage(userId, role, content, userName = null) {
    if (!this.conversations[userId]) {
      this.conversations[userId] = {
        userId: userId,
        userName: userName,
        messages: [],
        createdAt: new Date().toISOString(),
        lastMessageAt: new Date().toISOString()
      };
    }

    // Update userName if provided
    if (userName && !this.conversations[userId].userName) {
      this.conversations[userId].userName = userName;
    }

    // Add message
    this.conversations[userId].messages.push({
      role: role,
      content: content,
      timestamp: new Date().toISOString()
    });

    // Trim history if it exceeds max length
    if (this.conversations[userId].messages.length > this.maxHistoryLength) {
      this.conversations[userId].messages = this.conversations[userId].messages.slice(
        -this.maxHistoryLength
      );
    }

    // Update last message timestamp
    this.conversations[userId].lastMessageAt = new Date().toISOString();

    // Save to disk
    this.saveConversations();
  }

  clearConversation(userId) {
    if (this.conversations[userId]) {
      this.conversations[userId].messages = [];
      this.saveConversations();
    }
  }

  getAllConversations() {
    return this.conversations;
  }

  getConversationStats() {
    const stats = {
      totalConversations: Object.keys(this.conversations).length,
      totalMessages: 0,
      activeUsers: []
    };

    for (const [userId, conv] of Object.entries(this.conversations)) {
      stats.totalMessages += conv.messages.length;
      stats.activeUsers.push({
        userId: userId,
        userName: conv.userName,
        messageCount: conv.messages.length,
        lastMessageAt: conv.lastMessageAt
      });
    }

    return stats;
  }
}
