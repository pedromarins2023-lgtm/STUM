import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { User, type UserDocument } from './user.schema.js';

interface NovoUsuario {
  nome: string;
  email: string;
  senhaHash: string;
}

export interface AtualizarPerfilUsuario {
  nome?: string;
  fotoPerfil?: string;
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

  buscarPorIdComSenha(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).select('+senhaHash').exec();
  }

  buscarPorNome(nome: string, excluirId: string): Promise<UserDocument[]> {
    const nomeSeguro = nome.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    return this.userModel
      .find({
        _id: { $ne: excluirId },
        nome: { $regex: nomeSeguro, $options: 'i' },
      })
      .select('nome fotoPerfil')
      .sort({ nome: 1 })
      .limit(30)
      .exec();
  }

  buscarResumosPorIds(ids: string[]): Promise<UserDocument[]> {
    return this.userModel
      .find({ _id: { $in: ids } })
      .select('nome fotoPerfil')
      .exec();
  }

  atualizarPerfil(
    id: string,
    dados: AtualizarPerfilUsuario,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findByIdAndUpdate(id, { $set: dados }, { new: true, runValidators: true })
      .exec();
  }

  async atualizarSenha(
    id: string,
    senhaHashAtual: string,
    novaSenhaHash: string,
  ): Promise<boolean> {
    const resultado = await this.userModel
      .updateOne(
        { _id: id, senhaHash: senhaHashAtual },
        { $set: { senhaHash: novaSenhaHash } },
      )
      .exec();

    return resultado.modifiedCount === 1;
  }

  buscarPorId(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }
}