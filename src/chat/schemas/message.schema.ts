import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';


@Schema({ timestamps: true })
export class Message extends Document {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'The ID of the user who sent the message',
  })
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  sender: Types.ObjectId;

  @ApiProperty({
    example: 'global_room',
    description: 'The receiver ID or room name',
  })
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  receiver: Types.ObjectId;

  @ApiProperty({
    example: 'Hello world',
    description: 'The content of the message',
  })
  @Prop({ required: true })
  content: string;
}

export const MessageSchema = SchemaFactory.createForClass(Message);