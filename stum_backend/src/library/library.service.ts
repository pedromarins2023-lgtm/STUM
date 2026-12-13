import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  LibraryItem,
  type LibraryItemDocument,
} from './library-item.schema.js';

export interface JogoComprado {
  produtoId: string;
  nome: string;
  imagem: string;
  preco: number;
}

@Injectable()
export class LibraryService {
  constructor(
    @InjectModel(LibraryItem.name)
    private readonly libraryModel: Model<LibraryItem>,
  ) {}

  async listar(usuarioId: string) {
    const itens = await this.libraryModel
      .find({ usuarioId })
      .sort({ _id: 1 })
      .exec();

    return itens.map((item) => this.paraResposta(item));
  }

  async listarParaPerfil(usuarioId: string) {
    const itens = await this.libraryModel
      .find({ usuarioId })
      .select('produtoId nome imagem')
      .sort({ _id: 1 })
      .exec();

    return itens.map((item) => ({
      id: item.produtoId,
      nome: item.nome,
      imagem: item.imagem,
    }));
  }

  // Devolve os IDs, dentre os informados, que o usuário já possui
  async jogosJaPossuidos(
    usuarioId: string,
    produtoIds: string[],
  ): Promise<string[]> {
    const itens = await this.libraryModel
      .find({ usuarioId, produtoId: { $in: produtoIds } })
      .exec();

    return itens.map((item) => item.produtoId);
  }

  // Usado somente pelo módulo de pedidos, após a compra
  async adicionar(
    usuarioId: string,
    pedidoId: string,
    jogos: JogoComprado[],
  ): Promise<void> {
    await this.libraryModel.insertMany(
      jogos.map((jogo) => ({ usuarioId, pedidoId, ...jogo })),
    );
  }
  // Desfaz a inclusão de um pedido que não pôde ser concluído
  async removerDoPedido(pedidoId: string): Promise<void> {
    await this.libraryModel.deleteMany({ pedidoId }).exec();
  }
  private paraResposta(item: LibraryItemDocument) {
    return {
      id: item.produtoId,
      nome: item.nome,
      imagem: item.imagem,
      preco: item.preco,
      pedidoId: item.pedidoId,
      comprouEm: item.createdAt,
    };
  }
}