import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { Message } from './schemas/message.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<Message>,
    @Inject('CHAT_SERVICE') private client: ClientProxy, 
  ) {}

  async saveMessage(senderId: string, data: { content: string, receiverId: string }) {
    const newMessage = new this.messageModel({
      sender: senderId,
      receiver: data.receiverId, 
      content: data.content,
      timestamp: new Date(),
    });
    return await newMessage.save();
  }

  async getGlobalMessages() {
    return this.messageModel
      .find({ receiver: 'global_room' }) 
      .sort({ timestamp: 1 })          
      .limit(50)                       
      .populate('sender', 'username image') 
      .exec();
  }


  async emitNotification(message: any) {
    // This sends a background event to RabbitMQ
    this.client.emit('message_received', {
      receiverId: message.receiver,
      senderName: message.sender,
      text: message.content,
    });
  }
}