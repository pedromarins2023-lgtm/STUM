import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type FriendshipDocument = HydratedDocument<Friendship>;
export type FriendshipStatus = 'pendente' | 'aceita';

@Schema({ timestamps: true })
export class Friendship {
  @Prop({ type: String, required: true })
  usuarioA: string;

  @Prop({ type: String, required: true })
  usuarioB: string;

  @Prop({ type: String, required: true })
  solicitanteId: string;

  @Prop({ type: String, required: true })
  destinatarioId: string;

  @Prop({
    type: String,
    enum: ['pendente', 'aceita'],
    required: true,
    default: 'pendente',
  })
  status: FriendshipStatus;
}

export const FriendshipSchema = SchemaFactory.createForClass(Friendship);

FriendshipSchema.index({ usuarioA: 1, usuarioB: 1 }, { unique: true });
FriendshipSchema.index({ destinatarioId: 1, status: 1 });
FriendshipSchema.index({ solicitanteId: 1, status: 1 });
