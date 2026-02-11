import 'reflect-metadata';
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/chat.dto';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
  ) {}

  // Authenticate user on connection
  async handleConnection(client: Socket) {
    try {
      // 1. EXTRACT TOKEN (Look in 'auth' first, then 'headers')
      let token = client.handshake.auth.token;
      
      // Fallback: Check Headers (Postman sends it here)
      if (!token && client.handshake.headers.authorization) {
         token = client.handshake.headers.authorization;
      }
  
      // 2. CLEAN TOKEN (Remove "Bearer " if present)
      if (token && token.startsWith('Bearer ')) {
         token = token.split(' ')[1];
      }
  
      // 3. VALIDATE
      if (!token) {
         console.log('❌ Token missing. Disconnecting:', client.id);
         client.disconnect();
         return;
      }
  
      const payload = this.jwtService.verify(token);
      
      // 4. ATTACH USER TO SOCKET
      client.data.user = payload; 
      console.log(`✅ User connected: ${payload.username} (${client.id})`);
  
    } catch (e) {
      console.log('❌ Connection Rejected:', e.message);
      client.disconnect();
    }
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SendMessageDto,
  ) {
    const senderId = client.data.user.sub;
    
    const message = await this.chatService.saveMessage(senderId, data);

    await this.chatService.emitNotification(message);

    this.server.to(data.receiverId).emit('newMessage', message);
    
    return message;
  }

  @SubscribeMessage('readMessage')
  async handleReadMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { senderId: string },
  ) {
    const receiverId = client.data.user.sub;

    await this.chatService.markAsRead(receiverId, data.senderId);

    this.server.to(data.senderId).emit('messagesRead', {
      readBy: receiverId,
    });

    return { status: 'success' };
  }
}