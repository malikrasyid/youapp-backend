import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';
import { lastValueFrom } from 'rxjs';

@WebSocketGateway({
  cors: {
    origin: '*', // Allow all connections (Postman, Frontend)
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly chatService: ChatService,
    @Inject('CHAT_SERVICE') private readonly rabbitClient: ClientProxy, 
  ) {}

  async handleConnection(client: Socket) {
    try {
      let token = client.handshake.auth.token || client.handshake.headers.authorization;

      if (!token) {
        console.log(`[Connection] No token found for socket: ${client.id}`);
        client.disconnect();
        return;
      }

      if (token.startsWith('Bearer ')) {
        token = token.split(' ')[1];
      }

      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET, 
      });

      client.data.user = {
        userId: payload.sub || payload.id, 
        username: payload.username || payload.email || 'Anonymous',
      };

      await client.join('global_room');
      console.log(`User connected: ${client.data.user.username} (${client.data.user.userId})`);

    } catch (error) {
      console.error(`Connection Rejected: ${error.message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { content: string }, 
    @ConnectedSocket() client: Socket,
  ) {
    const user = client.data.user;
    if (!user) return;

    const messagePayload = {
      id: Date.now().toString(), 
      sender: user.username,     
      senderId: user.userId,     
      content: data.content,
      timestamp: new Date().toISOString(),
    };

    this.server.to('global_room').emit('receiveMessage', messagePayload);

    try {
      await this.chatService.saveMessage(user.userId, {
        content: data.content,
        receiverId: 'global_room', 
      });

      await lastValueFrom(
        this.rabbitClient.emit('message_created', {
          senderId: user.userId,
          content: data.content,
          receiverId: 'global_room',
        })
      );
      
      console.log(`[RabbitMQ] Message sent for user: ${user.username}`);
    } catch (err) {
      console.error(`[Error] Failed to process message: ${err.message}`);
    }
  }
}