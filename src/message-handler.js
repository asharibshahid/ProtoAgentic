import { OpenAIAgent } from './openai-agent.js';
import { MemoryManager } from './memory-manager.js';

export class MessageHandler {
  constructor() {
    this.agent = new OpenAIAgent();
    this.memory = new MemoryManager();
  }

  async processMessage(userId, messageText, userName, messageObject) {
    try {
      // Handle media messages
      if (messageObject.hasMedia) {
        return await this.handleMediaMessage(userId, userName, messageObject);
      }

      // Handle quoted/reply messages
      let contextText = messageText;
      if (messageObject.hasQuotedMsg) {
        const quotedMsg = await messageObject.getQuotedMessage();
        contextText = `[Replying to: "${quotedMsg.body}"]\n${messageText}`;
      }

      // Get conversation history for this user
      const conversationHistory = this.memory.getConversation(userId);

      // Add user message to history
      this.memory.addMessage(userId, 'user', contextText, userName);

      // Generate AI response using OpenAI Agent
      const aiResponse = await this.agent.generateResponse(
        contextText,
        conversationHistory,
        userName
      );

      // Add assistant response to history
      this.memory.addMessage(userId, 'assistant', aiResponse);

      return aiResponse;
    } catch (error) {
      console.error('Error in message handler:', error);
      throw error;
    }
  }

  async handleMediaMessage(userId, userName, messageObject) {
    try {
      const media = await messageObject.downloadMedia();
      
      if (!media) {
        return "I received your media, but couldn't download it. Please try sending it again.";
      }

      // Handle images with vision API
      if (media.mimetype.startsWith('image/')) {
        console.log(`   📸 Image received from ${userName}`);
        
        const caption = messageObject.body || 'What can you tell me about this image?';
        
        // Get conversation history
        const conversationHistory = this.memory.getConversation(userId);
        
        // Add user message with image context
        this.memory.addMessage(userId, 'user', `[Sent an image] ${caption}`, userName);
        
        // Analyze image using OpenAI Vision
        const aiResponse = await this.agent.analyzeImage(
          media.data,
          media.mimetype,
          caption,
          conversationHistory,
          userName
        );
        
        // Add assistant response to history
        this.memory.addMessage(userId, 'assistant', aiResponse);
        
        return aiResponse;
      }

      // Handle other media types
      const mediaType = media.mimetype.split('/')[0];
      return `I received your ${mediaType} file. Currently, I can only analyze images. For other file types, please describe what you'd like help with!`;
      
    } catch (error) {
      console.error('Error handling media:', error);
      return "Sorry, I had trouble processing that media file. Could you try sending it again or describe what you need help with?";
    }
  }
}