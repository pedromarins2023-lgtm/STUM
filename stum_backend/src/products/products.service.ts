import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product, type ProductDocument } from './product.schema.js';

const ID_VALIDO = /^[a-f\d]{24}$/i;

// Impede que caracteres da busca sejam tratados como expressão regular
const escaparBusca = (texto: string) =>
  texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
  ) {}

  async listar(busca?: unknown) {
    const termo = typeof busca === 'string' ? busca.trim() : '';

    const filtro = termo
      ? { nome: { $regex: escaparBusca(termo), $options: 'i' } }
      : {};

    // Ordena por _id para manter a ordem em que os jogos foram cadastrados
    const produtos = await this.productModel
      .find(filtro)
      .sort({ _id: 1 })
      .exec();

    return produtos.map((produto) => this.paraResposta(produto));
  }

  async buscarPorId(id: string) {
    return this.paraResposta(await this.encontrar(id));
  }

  async criar(dto: CreateProductDto) {
    try {
      const produto = await this.productModel.create(dto);
      return this.paraResposta(produto);
    } catch (error) {
      this.tratarDuplicado(error);
      throw error;
    }
  }

  async atualizar(id: string, dto: UpdateProductDto) {
    this.validarId(id);

    // Só envia ao banco os campos que realmente foram informados
    const campos = Object.fromEntries(
      Object.entries(dto).filter(([, valor]) => valor !== undefined),
    );

    try {
      const produto = await this.productModel
        .findByIdAndUpdate(
          id,
          { $set: campos },
          { new: true, runValidators: true },
        )
        .exec();

      if (!produto) {
        throw new NotFoundException('Produto não encontrado.');
      }

      return this.paraResposta(produto);
    } catch (error) {
      this.tratarDuplicado(error);
      throw error;
    }
  }

  async remover(id: string): Promise<void> {
    this.validarId(id);

    const removido = await this.productModel.findByIdAndDelete(id).exec();

    if (!removido) {
      throw new NotFoundException('Produto não encontrado.');
    }
  }

  private validarId(id: string): void {
    if (!ID_VALIDO.test(id)) {
      throw new NotFoundException('Produto não encontrado.');
    }
  }

  private async encontrar(id: string): Promise<ProductDocument> {
    this.validarId(id);

    const produto = await this.productModel.findById(id).exec();

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }

  // 11000 é o código do MongoDB para valor duplicado
  private tratarDuplicado(error: unknown): void {
    if ((error as { code?: number }).code === 11000) {
      throw new ConflictException('Já existe um produto com este nome.');
    }
  }

  private paraResposta(produto: ProductDocument) {
    return {
      id: produto.id as string,
      nome: produto.nome,
      preco: produto.preco,
      imagem: produto.imagem,
      imagens: [...produto.imagens],
      tags: [...produto.tags],
      descricao: produto.descricao,
      trailerUrl: produto.trailerUrl,
      steamAppId: produto.steamAppId,
    };
  }
}