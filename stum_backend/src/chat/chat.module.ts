import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Friendship, FriendshipSchema } from '../friends/friendship.schema.js';
import { ChatController } from './chat.controller.js';
import { ChatMessage, ChatMessageSchema } from './chat-message.schema.js';
import { ChatService } from './chat.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ChatMessage.name, schema: ChatMessageSchema },
      { name: Friendship.name, schema: FriendshipSchema },
    ]),
  ],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
