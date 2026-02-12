import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EventPattern, Payload } from '@nestjs/microservices';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // RabbitMQ Consumer, Listens for 'message_created' event from Gateway
  @EventPattern('message_created')
  async handleMessageCreated(@Payload() data: { senderId: string, content: string, receiverId: string }) {
    console.log('🐰 RabbitMQ Consuming:', data);
    
    // Save to MongoDB
    await this.chatService.saveMessage(data.senderId, {
        content: data.content,
        receiverId: data.receiverId
    });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('history')
  async getChatHistory() {
    return await this.chatService.getGlobalMessages();
  }
}