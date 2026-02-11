import { IsNotEmpty, IsString, IsMongoId } from 'class-validator';

export class SendMessageDto {
  @IsMongoId()
  @IsNotEmpty()
  receiverId: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}

export class ViewMessagesDto {
  @IsMongoId()
  @IsNotEmpty()
  partnerId: string;
}