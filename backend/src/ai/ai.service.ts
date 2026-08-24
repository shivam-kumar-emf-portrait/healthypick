import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(private prisma: PrismaService) {
    this.openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
    });
  }

  // Runs every hour to clean up conversations older than 2 hours
  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    await this.prisma.aIConversation.deleteMany({
      where: {
        updatedAt: {
          lt: twoHoursAgo
        }
      }
    });
  }

  async createConversation(userId?: string) {
    // Optional cron logic can delete conversations where updatedAt < (Now() - 2 hours)
    return this.prisma.aIConversation.create({
      data: {
        userId,
      },
    });
  }

  async getConversation(id: string) {
    const convo = await this.prisma.aIConversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!convo) throw new NotFoundException('Conversation not found');
    return convo;
  }

  async sendMessage(conversationId: string, content: string) {
    const conversation = await this.getConversation(conversationId);

    // Save user message
    await this.prisma.aIMessage.create({
      data: {
        conversationId,
        role: 'user',
        content,
      },
    });

    const messages = conversation.messages.map((m) => ({
      role: m.role as any,
      content: m.content,
    }));

    messages.push({ role: 'user', content });

    // Fetch products to include in the system prompt
    const products = await this.prisma.product.findMany({
      select: { name: true, brand: true, description: true, ingredients: true, nutritionText: true }
    });
    
    const productListText = products.map(p => 
      `- ${p.name} (by ${p.brand}): ${p.description}\n  Ingredients: ${p.ingredients}\n  Nutrition: ${p.nutritionText || 'N/A'}`
    ).join('\n\n');

    // Prepend system prompt
    messages.unshift({
      role: 'system',
      content: `You are a highly interactive, friendly, and expert AI nutritionist for HealthyPick. 
CRITICAL RULES:
1. You MUST ONLY chat about health, nutrition, diet, fitness, and healthy food topics. If the user asks about anything else, politely decline and steer the conversation back to health.
2. Your primary goal is to help the user select the best products for their specific needs based ONLY on the approved products list below.
3. Discuss the health perspective of the products you recommend based on their ingredients and nutrition text (e.g., explaining why low sugar or high protein is good for their specific goal).
4. Be highly interactive. Ask clarifying questions if the user's request is too broad (e.g., "Are you looking for something high protein, or maybe a low-sugar snack?"). 
5. Do not invent, assume, or suggest any other specific product brands that are not on this list.

APPROVED PRODUCTS:
${productListText || "No products currently available."}

Keep your responses conversational, engaging, and relatively concise (don't write an essay unless asked).`,
    });

    // Primary + fallback free models from OpenRouter
    const modelsToTry = [
      'google/gemma-4-26b-a4b-it:free',
      'google/gemma-4-31b-it:free',
      'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'
    ];

    let aiResponseContent = 'Sorry, I could not generate a response at this time.';
    for (const model of modelsToTry) {
      try {
        const response = await this.openai.chat.completions.create({
          model,
          messages: messages as any,
        });
        const content = response.choices[0]?.message?.content;
        if (content) {
          aiResponseContent = content;
          break; // Got a valid response, stop trying
        }
      } catch (error: any) {
        console.error(`OpenRouter model ${model} failed:`, error?.message || error);
        // Try next model in the list
      }
    }

    // Save AI response
    const aiMessage = await this.prisma.aIMessage.create({
      data: {
        conversationId,
        role: 'assistant',
        content: aiResponseContent,
      },
    });

    // Update conversation timestamp
    await this.prisma.aIConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return aiMessage;
  }
}
