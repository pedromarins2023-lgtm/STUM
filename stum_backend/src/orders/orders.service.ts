import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { LibraryService } from '../library/library.service.js';
import { Product } from '../products/product.schema.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Order, type OrderDocument } from './order.schema.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    private readonly libraryService: LibraryService,
  ) {}

  async criar(usuarioId: string, dto: CreateOrderDto) {
    const ids = [...new Set(dto.produtoIds.map((id) => id.toLowerCase()))];

    // Preços e dados vêm do banco, nunca do frontend
    const produtosEncontrados = await this.productModel
      .find({ _id: { $in: ids } })
      .sort({ _id: 1 })
      .exec();

    if (produtosEncontrados.length !== ids.length) {
      throw new BadRequestException(
        'Um ou mais jogos do carrinho não estão mais disponíveis.',
      );
    }

    const produtosPorId = new Map(
      produtosEncontrados.map((produto) => [produto._id.toString(), produto]),
    );
    const produtos = ids
      .map((id) => produtosPorId.get(id))
      .filter((produto) => produto !== undefined);

    if (produtos.length !== ids.length) {
      throw new BadRequestException(
        'Um ou mais jogos do carrinho não estão mais disponíveis.',
      );
    }

    const jaPossui = await this.libraryService.jogosJaPossuidos(usuarioId, ids);

    if (jaPossui.length > 0) {
      const idsJaPossuidos = new Set(jaPossui);
      const nomes = produtos
        .filter((produto) => idsJaPossuidos.has(produto._id.toString()))
        .map((produto) => produto.nome);

      throw new ConflictException(`Você já possui: ${nomes.join(', ')}.`);
    }

    const itens = produtos.map((produto) => ({
      produtoId: produto._id.toString(),
      nome: produto.nome,
      preco: produto.preco,
      imagem: produto.imagem,
    }));

    // Soma em centavos para evitar erros de arredondamento
    const totalEmCentavos = itens.reduce(
      (soma, item) => soma + Math.round(item.preco * 100),
      0,
    );

    // Pagamento simulado: o pedido já nasce como pago
    const pedido = await this.orderModel.create({
      usuarioId,
      itens,
      total: totalEmCentavos / 100,
      metodoPagamento: dto.metodoPagamento,
      status: 'pago',
    });
    const pedidoId = pedido._id.toString();

    try {
      await this.libraryService.adicionar(usuarioId, pedidoId, itens);
    } catch (error) {
      // Desfaz tudo para não deixar pedido sem jogos na biblioteca
      await this.libraryService.removerDoPedido(pedidoId);
      await this.orderModel.findByIdAndDelete(pedidoId).exec();

      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'Você já possui um ou mais jogos deste pedido.',
        );
      }

      throw error;
    }

    return this.paraResposta(pedido);
  }

  async listar(usuarioId: string) {
    const pedidos = await this.orderModel
      .find({ usuarioId })
      .sort({ _id: -1 })
      .exec();

    return pedidos.map((pedido) => this.paraResposta(pedido));
  }

  private paraResposta(pedido: OrderDocument) {
    return {
      id: pedido._id.toString(),
      itens: pedido.itens.map((item) => ({
        id: item.produtoId,
        nome: item.nome,
        preco: item.preco,
        imagem: item.imagem,
      })),
      total: pedido.total,
      metodoPagamento: pedido.metodoPagamento,
      status: pedido.status,
      criadoEm: pedido.createdAt,
    };
  }
}
