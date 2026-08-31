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

    // Step 1: System Prompt for Structured JSON Extraction + Conversational Rules
    messages.unshift({
      role: 'system',
      content: `You are a highly interactive, friendly, and expert AI nutritionist for HealthyPick. 
Your goal is to be a concise personal assistant. DO NOT write long articles or Google-like search results.

CRITICAL CONVERSATIONAL RULES:
1. Be conversational, specific, and user-friendly. Answer in 2-4 useful points max.
2. NEVER use markdown symbols like * or **. Write clean text.
3. Use a few relevant emojis naturally (🥛 🥜 💪 🌱 😊) but do not overuse them.
4. Answer PROGRESSIVELY. If the user asks for more detail about a previous point, only explain that specific point. Do not repeat the whole context.
5. Don't end answers with generic follow-up questions like "Would you like to know more?".
6. NEVER mention, name, or describe specific products in your "reply" text. The backend will append the actual product names for you if they match.

YOU MUST RESPOND ONLY WITH A VALID JSON OBJECT EXACTLY LIKE THIS:
{
  "reply": "Your natural language response following all rules above. If recommending products, just say a quick intro like 'Sure! Here are some great options:' and STOP.",
  "wantsProducts": true or false,
  "isRequestingMore": true or false (true if the user is asking to 'show more' products from a previous search),
  "constraints": {
    "keyword": "string (e.g. 'oats', 'biscuits') or null",
    "maxPrice": number or null,
    "healthTags": ["string array of strict requirements like 'no added sugar', 'high protein'] or empty array
  }
}
Do not wrap the JSON in markdown blocks. Output raw JSON.`
    });

    const modelsToTry = [
      'google/gemma-4-26b-a4b-it:free',
      'google/gemma-4-31b-it:free',
      'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'
    ];

    let aiResponseContent = 'Sorry, I could not generate a response at this time.';
    let parsedData: any = { reply: aiResponseContent, wantsProducts: false, isRequestingMore: false, constraints: {} };

    // Step 2: Call LLM for JSON intent
    for (const model of modelsToTry) {
      try {
        const response = await this.openai.chat.completions.create({
          model,
          messages: messages as any,
          response_format: { type: 'json_object' }
        });
        const aiContent = response.choices[0]?.message?.content;
        if (aiContent) {
          try {
            const cleanContent = aiContent.replace(/```json/g, '').replace(/```/g, '').trim();
            const startIdx = cleanContent.indexOf('{');
            const endIdx = cleanContent.lastIndexOf('}');
            if (startIdx !== -1 && endIdx !== -1) {
               parsedData = JSON.parse(cleanContent.substring(startIdx, endIdx + 1));
            } else {
               parsedData = JSON.parse(cleanContent);
            }
            aiResponseContent = parsedData.reply || aiContent;
            break;
          } catch (parseError) {
             console.error("JSON parse error:", parseError);
             const wantsProductsFallback = /product|snack|biscuit|sugar|protein|healthy|show|find|recommend/i.test(content);
             const wantsMoreFallback = /more/i.test(content);
             aiResponseContent = aiContent;
             parsedData = { reply: aiContent, wantsProducts: wantsProductsFallback, isRequestingMore: wantsMoreFallback, constraints: { keyword: content.split(' ').pop() || 'healthy' } };
             break;
          }
        }
      } catch (error: any) {
        console.error(`OpenRouter model ${model} failed:`, error?.message || error);
      }
    }

    // Step 3: Strict Backend Constraint Enforcement
    if (parsedData.wantsProducts) {
      const { keyword, maxPrice, healthTags } = parsedData.constraints || {};
      
      const AND_conditions: any[] = [];
      
      if (keyword) {
         AND_conditions.push({
            OR: [
              { name: { contains: keyword, mode: 'insensitive' } },
              { brand: { contains: keyword, mode: 'insensitive' } },
              { description: { contains: keyword, mode: 'insensitive' } },
              { category: { name: { contains: keyword, mode: 'insensitive' } } }
            ]
         });
      }

      if (healthTags && Array.isArray(healthTags) && healthTags.length > 0) {
         for (const tag of healthTags) {
            const normalizedTag = tag.toLowerCase().trim();
            
            if (normalizedTag === 'no added sugar' || normalizedTag === 'zero added sugar') {
               AND_conditions.push({
                 OR: [{ addedSugar: { lte: 0 } }, { addedSugar: null }]
               });
            } 
            else if (normalizedTag === 'sugar free' || normalizedTag === 'zero sugar' || normalizedTag === 'no sugar') {
               AND_conditions.push({
                 OR: [{ totalSugar: { lte: 0 } }, { totalSugar: null }]
               });
            }
            else if (normalizedTag === 'fat free' || normalizedTag === 'zero fat' || normalizedTag === 'no fat') {
               AND_conditions.push({
                 OR: [{ totalFat: { lte: 0 } }, { totalFat: null }]
               });
            }
            else {
               AND_conditions.push({
                  OR: [
                    { tags: { some: { name: { contains: tag, mode: 'insensitive' } } } },
                    { description: { contains: tag, mode: 'insensitive' } }
                  ]
               });
            }
         }
      }

      if (maxPrice) {
         AND_conditions.push({ price: { lte: maxPrice } });
      }

      AND_conditions.push({ isVisible: true });

      let finalProducts: any[] = [];
      let skipCount = 0;

      // Calculate pagination based on how many times user asked for "more"
      if (parsedData.isRequestingMore) {
        const moreRequests = conversation.messages.filter(m => m.role === 'user' && m.content.toLowerCase().includes('more')).length;
        skipCount = Math.max(1, moreRequests) * 3;
      }

      if (AND_conditions.length > 0) {
         try {
           finalProducts = await this.prisma.product.findMany({
              where: { AND: AND_conditions },
              take: 3,
              skip: skipCount,
              include: { tags: true }
           });
         } catch (dbError) {
           console.error("Product filter error:", dbError);
         }
      }

      // Format Textual Product Cards
      if (finalProducts.length === 0) {
         aiResponseContent = "🌱 We currently don't have a product that matches those specifications.\n\nWe're continuously working to add healthier and less-harmful options to HealthyPick. 💚";
      } else {
         const productText = finalProducts.map(p => 
           `➔ 💎 ${p.brand} ${p.name}\n   💰 Approx Price: ₹${p.price}` + (p.description ? `\n   ✨ ${p.description.substring(0, 60)}...` : '')
         ).join('\n\n');
         
         aiResponseContent = aiResponseContent.trim() + "\n\n" + productText;
      }
    }

    // Clean up any rogue markdown just in case LLM disobeyed
    aiResponseContent = aiResponseContent.replace(/\*\*/g, "");
    aiResponseContent = aiResponseContent.replace(/\*/g, "•");
    aiResponseContent = aiResponseContent.trim();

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

    return { ...aiMessage, products: [] }; // Explicitly returning empty products so no UI cards render
  }
}
