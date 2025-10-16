import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

export class OpenAIAgent{
  constructor() {
    // Initialize Gemini client
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    // Select model
    this.modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    this.model = this.genAI.getGenerativeModel({ model: this.modelName });

    // Basic config
    this.botName = process.env.BOT_NAME || 'WhatsApp AI Assistant';
    this.systemPrompt = process.env.BOT_SYSTEM_PROMPT || 
      `You are a helpful AI assistant on WhatsApp who has to closed the deal about This services (AI Automation | Agentic AI | Web Dev | Custom Software | Logo/Web Design | AI Products | Multi-Agent Systems | Consulting | )and . Be friendly, concise, and helpful. 
      Keep responses short and natural for WhatsApp chat (not too long). try to gave replyin short but Based on query when is necearry to give long to long and , You are  support BoT For Tech Company clients/Leas/NewCustomers`;
  } 

  // 🗨️ Text-based chat
  async generateResponse(userMessage, conversationHistory = [], userName = "User") {
    try {
      // Combine system prompt + conversation context
      let context = `${this.systemPrompt}\n\nYou're chatting with ${userName} on WhatsApp.`;
      let historyText = "";

      const recentHistory = conversationHistory.slice(-10);
      for (const msg of recentHistory) {
        historyText += `\n${msg.role === "user" ? userName : this.botName}: ${msg.content}`;
      }

      const finalPrompt = `${context}\n\nChat history:\n${historyText}\n\n${userName}: ${userMessage}\n${this.botName}:`;

      console.log(`🤖 Generating Gemini response using ${this.modelName}...`);

      // Generate content via Gemini API
      const result = await this.model.generateContent(finalPrompt);

      const response = result.response.text().trim();

      console.log("✅ Gemini response generated successfully!");
      return response;

    } catch (error) {
      console.error("Gemini API Error:", error.message);
      return "❌ Sorry, I'm temporarily unavailable. Please try again later.";
    }
  }

  // 🖼️ Image analysis
  async analyzeImage(imageBase64, mimeType, caption = "", conversationHistory = [], userName = "User") {
    try {
      console.log(`🤖 Analyzing image using ${this.modelName}...`);

      const parts = [
        { text: `${this.systemPrompt}\nYou are chatting with ${userName} who sent you an image. Analyze and respond helpfully.` },
        { text: caption || "No caption provided." },
        { inlineData: { mimeType: mimeType, data: imageBase64 } }
      ];

      const result = await this.model.generateContent({ contents: [{ role: "user", parts }] });

      const response = result.response.text().trim();
      console.log("✅ Image analysis complete!");
      return response;

    } catch (error) {
      console.error("Gemini Vision API Error:", error.message);
      return "❌ Sorry, image analysis is currently unavailable.";
    }
  }
}
