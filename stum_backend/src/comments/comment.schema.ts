import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type CommentDocument = HydratedDocument<Comment>;

@Schema({ timestamps: true, collection: 'comentarios' })
export class Comment {
  @Prop({ type: String, required: true })
  produtoId: string;

  @Prop({ type: String, required: true })
  usuarioId: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 80 })
  usuario: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 500 })
  texto: string;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  estrelas: number;

  createdAt?: Date;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);
CommentSchema.index({ produtoId: 1, _id: -1 });
