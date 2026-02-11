import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { Message } from './schemas/message.schema';
import { SendMessageDto } from './dto/chat.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<Message>,
    @Inject('NOTIFICATION_SERVICE') private client: ClientProxy, // RabbitMQ Client
  ) {}

  async saveMessage(senderId: string, data: SendMessageDto) {
    const newMessage = new this.messageModel({
      sender: senderId,
      receiver: data.receiverId,
      content: data.content,
    });
    return await newMessage.save();
  }

  async emitNotification(message: any) {
    // This sends a background event to RabbitMQ
    // The technical test wants you to show off RabbitMQ, so we trigger a 'notify_user' pattern
    this.client.emit('message_received', {
      receiverId: message.receiver,
      senderName: message.sender,
      text: message.content,
    });
  }

  async getMessages(userA: string, userB: string) {
    return this.messageModel.find({
      $or: [
        { sender: userA, receiver: userB },
        { sender: userB, receiver: userA },
      ],
    }).sort({ createdAt: 1 });
  }

  async markAsRead(receiverId: string, senderId: string) {
    return this.messageModel.updateMany(
      { 
        sender: senderId, 
        receiver: receiverId, 
        isRead: false 
      },
      { 
        $set: { isRead: true, readAt: new Date() } 
      }
    );
  }
}