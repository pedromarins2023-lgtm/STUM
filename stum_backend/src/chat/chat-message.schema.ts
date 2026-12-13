import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type ChatMessageDocument = HydratedDocument<ChatMessage>;

@Schema({ timestamps: true })
export class ChatMessage {
  @Prop({ type: String, required: true })
  conversaId: string;

  @Prop({ type: String, required: true })
  remetenteId: string;

  @Prop({ type: String, required: true })
  destinatarioId: string;

  @Prop({ type: String, required: true, maxlength: 2000 })
  texto: string;

  createdAt?: Date;
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);

ChatMessageSchema.index({ conversaId: 1, _id: 1 });
