import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type LibraryItemDocument = HydratedDocument<LibraryItem>;

@Schema({ timestamps: true })
export class LibraryItem {
  @Prop({ type: String, required: true })
  usuarioId: string;

  @Prop({ type: String, required: true })
  produtoId: string;

  @Prop({ type: String, required: true })
  pedidoId: string;

  // Dados do jogo no momento da compra
  @Prop({ type: String, required: true })
  nome: string;

  @Prop({ type: String, required: true })
  imagem: string;

  @Prop({ type: Number, required: true, min: 0 })
  preco: number;

  // Preenchido automaticamente pela opção "timestamps"
  createdAt?: Date;
}

export const LibraryItemSchema = SchemaFactory.createForClass(LibraryItem);

// Um usuário não pode ter o mesmo jogo duas vezes
LibraryItemSchema.index({ usuarioId: 1, produtoId: 1 }, { unique: true });