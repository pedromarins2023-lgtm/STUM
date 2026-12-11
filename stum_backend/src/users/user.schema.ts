import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type TipoUsuario = 'usuario' | 'admin';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true, trim: true, maxlength: 80 })
  nome: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  // Hash da senha; não é retornado nas consultas por padrão
  @Prop({ type: String, required: true, select: false })
  senhaHash: string;

  @Prop({ type: String, enum: ['usuario', 'admin'], default: 'usuario' })
  tipo: TipoUsuario;

  @Prop({ type: String })
  fotoPerfil?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);