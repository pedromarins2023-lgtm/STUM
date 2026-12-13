import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 120,
  })
  nome: string;

  @Prop({ type: Number, required: true, min: 0 })
  preco: number;

  @Prop({ type: String, required: true, trim: true })
  imagem: string;

  @Prop({ type: [String], default: [] })
  imagens: string[];

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: String, default: '', trim: true })
  descricao: string;

  @Prop({ type: String, default: '', trim: true })
  trailerUrl: string;

  // ID do jogo na Steam, usado pelo frontend para buscar imagens e trailer
  @Prop({ type: Number })
  steamAppId?: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);