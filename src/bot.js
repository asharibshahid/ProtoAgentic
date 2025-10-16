// This file is intentionally left blank.import pkg from 'whatsapp-web.js';
import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;


import qrcode from 'qrcode-terminal';
import { MessageHandler } from './message-handler.js';

export class WhatsAppBot {
  constructor() {
    // Initialize WhatsApp client with local authentication
    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: '.wwebjs_auth'
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      }
    });

    // Initialize message handler
    this.messageHandler = new MessageHandler();

    // Setup event listeners
    this.setupEventListeners();
  }

  setupEventListeners() {
    // QR Code event - Display QR for first-time login
    this.client.on('qr', (qr) => {
      console.log('\n📱 Scan this QR code with WhatsApp:\n');
      qrcode.generate(qr, { small: true });
      console.log('\n💡 Open WhatsApp > Linked Devices > Link a Device');
      console.log('   Then scan the QR code above\n');
    });

    // Authentication event
    this.client.on('authenticated', () => {
      console.log('✅ Authentication successful!');
    });

    // Ready event - Bot is ready to receive messages
    this.client.on('ready', () => {
      console.log('\n✅ WhatsApp Bot is ready and connected!');
      console.log('📞 Listening for incoming messages...\n');
      console.log('─'.repeat(60));
    });

    // Message event - Handle incoming messages
    this.client.on('message', async (message) => {
      try {
        await this.handleMessage(message);
      } catch (error) {
        console.error('❌ Error handling message:', error);
      }
    });

    // Disconnection event
    this.client.on('disconnected', (reason) => {
      console.log('⚠️  Bot disconnected:', reason);
      console.log('🔄 Attempting to reconnect...');
    });

    // Authentication failure
    this.client.on('auth_failure', (msg) => {
      console.error('❌ Authentication failure:', msg);
      console.log('\n💡 Try deleting the .wwebjs_auth folder and scan QR again');
    });
  }

  async handleMessage(message) {
    // Ignore messages from status broadcasts
    if (message.from === 'status@broadcast') {
      return;
    }

    // Ignore messages sent by the bot itself
    if (message.fromMe) {
      return;
    }

    // Get sender info
    const contact = await message.getContact();
    const senderName = contact.pushname || contact.number;
    const senderId = message.from;

    console.log(`\n📨 New message from ${senderName} (${senderId})`);
    console.log(`   Message: ${message.body.substring(0, 100)}${message.body.length > 100 ? '...' : ''}`);

    // Show typing indicator
    const chat = await message.getChat();
    await chat.sendStateTyping();

    try {
      // Process message through AI agent
      const response = await this.messageHandler.processMessage(
        senderId,
        message.body,
        senderName,
        message
      );

      // Send response
      await message.reply(response);
      console.log(`✅ Replied to ${senderName}`);
      console.log('─'.repeat(60));
    } catch (error) {
      console.error(`❌ Error processing message from ${senderName}:`, error.message);
      
      // Send error message to user
      await message.reply(
        '❌ Sorry, I encountered an error processing your message. Please try again later.'
      );
    } finally {
      // Clear typing indicator
      await chat.clearState();
    }
  }

  async initialize() {
    console.log('🚀 Initializing WhatsApp Bot...\n');
    await this.client.initialize();
  }

  async destroy() {
    console.log('🔌 Disconnecting from WhatsApp...');
    await this.client.destroy();
    console.log('👋 Bot stopped successfully');
  }
}