import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('conversation')
  createConversation(@Body() body?: { userId?: string }) {
    return this.aiService.createConversation(body?.userId);
  }

  @Get('conversation/:id')
  getConversation(@Param('id') id: string) {
    return this.aiService.getConversation(id);
  }

  @Post('conversation/:id/message')
  sendMessage(@Param('id') id: string, @Body() body: { content: string }) {
    return this.aiService.sendMessage(id, body.content);
  }
}
