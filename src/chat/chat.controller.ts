import { Controller, Post, Put, Get, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller('api')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('sendMessage')
  async sendMessage(@Request() req, @Body() sendMessageDto: SendMessageDto) {
    const senderId = req.user.userId;
    const message = await this.chatService.saveMessage(senderId, sendMessageDto);
    
    // Also trigger the RabbitMQ notification here for REST-based messages
    await this.chatService.emitNotification(message);
    
    return { message: 'Message sent successfully', data: message };
  }

  @Get('viewMessages')
  async viewMessages(@Request() req, @Query('partnerId') partnerId: string) {
    const userId = req.user.userId;
    const messages = await this.chatService.getMessages(userId, partnerId);
    return { message: 'Messages fetched successfully', data: messages };
  }

  @Put('markAsRead')
  async markAsRead(@Request() req, @Body('senderId') senderId: string) {
    const result = await this.chatService.markAsRead(req.user.userId, senderId);
    return { message: 'Messages marked as read', data: result };
  }

  @EventPattern('message_received')
  async handleMessageNotification(@Payload() data: any) {
    console.log('--- RabbitMQ NOTIFICATION ---');
    console.log(`To User: ${data.receiverId}`);
    console.log(`From: ${data.senderName}`);
    console.log(`Content: ${data.text}`);
    console.log('-----------------------------');
    
  }
}