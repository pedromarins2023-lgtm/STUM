import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { User, type UserDocument } from './user.schema.js';

interface NovoUsuario {
  nome: string;
  email: string;
  senhaHash: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async criar(dados: NovoUsuario): Promise<UserDocument> {
    try {
      // Os campos são copiados um a um para ninguém definir o próprio "tipo"
      return await this.userModel.create({
        nome: dados.nome,
        email: dados.email,
        senhaHash: dados.senhaHash,
      });
    } catch (error) {
      // 11000 é o código do MongoDB para valor duplicado
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('Este e-mail já está cadastrado.');
      }
      throw error;
    }
  }

  // Usado somente no login, por isso inclui o hash da senha
  buscarPorEmailComSenha(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select('+senhaHash')
      .exec();
  }

  buscarPorId(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }
}