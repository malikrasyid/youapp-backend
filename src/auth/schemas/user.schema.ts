import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, unique: true, trim: true })
  username: string;

  @Prop({ required: true, select: false }) // Security: Hide by default
  password: string;

  // Profile Fields from Figma
  @Prop() name?: string;
  @Prop() birthday?: string;
  @Prop() gender?: string;
  @Prop() height?: number;
  @Prop() weight?: number;
  @Prop() interests?: string[];
  @Prop() image?: string;
  @Prop() zodiac?: string;
  @Prop() horoscope?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);