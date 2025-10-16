import { WhatsAppBot } from './src/bot.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Validate required environment variables
if (!process.env.GEMINI_API_KEY) {
  console.error('❌ Error: GEMINI_API_KEY is not set in .env file');
  console.error('Please create a .env file with your GEMINI API key');
  console.error('Example: GEMINI_API_KEY=sk-...');
  process.exit(1);
}

// ASCII Art Banner
console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        🤖 WhatsApp Agentic Bot v1.0.0                     ║
║        Powered by GEMINI & whatsapp-web.js                ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

// Initialize and start the bot
const bot = new WhatsAppBot();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n🛑 Shutting down bot gracefully...');
  await bot.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n🛑 Shutting down bot gracefully...');
  await bot.destroy();
  process.exit(0);
});

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the bot
bot.initialize();