import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type MetodoPagamento = 'pix' | 'cartao';

export type StatusPedido = 'pendente' | 'pago' | 'cancelado';

export type OrderDocument = HydratedDocument<Order>;

// Jogo comprado, com o preço pago naquele momento
@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: String, required: true })
  produtoId: string;

  @Prop({ type: String, required: true })
  nome: string;

  @Prop({ type: Number, required: true, min: 0 })
  preco: number;

  @Prop({ type: String, required: true })
  imagem: string;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: String, required: true, index: true })
  usuarioId: string;

  @Prop({ type: [OrderItemSchema] })
  itens: OrderItem[];

  @Prop({ type: Number, required: true, min: 0 })
  total: number;

  @Prop({ type: String, enum: ['pix', 'cartao'], required: true })
  metodoPagamento: MetodoPagamento;

  @Prop({
    type: String,
    enum: ['pendente', 'pago', 'cancelado'],
    default: 'pago',
  })
  status: StatusPedido;

  // Preenchido automaticamente pela opção "timestamps"
  createdAt?: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);