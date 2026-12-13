import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { UsersService } from '../users/users.service.js';
import { Product } from '../products/product.schema.js';
import { Comment, type CommentDocument } from './comment.schema.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

const ID_VALIDO = /^[a-f\d]{24}$/i;

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private readonly commentModel: Model<Comment>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    private readonly usersService: UsersService,
  ) {}

  async listar(produtoId: string) {
    this.validarProdutoId(produtoId);

    const comentarios = await this.commentModel
      .find({ produtoId })
      .sort({ _id: -1 })
      .exec();

    return comentarios.map((comentario) => this.paraResposta(comentario));
  }

  async adicionar(produtoId: string, usuarioId: string, dto: CreateCommentDto) {
    this.validarProdutoId(produtoId);

    const produto = await this.productModel.findById(produtoId).exec();
    if (!produto) {
      throw new NotFoundException('Jogo não encontrado.');
    }

    const usuario = await this.usersService.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    const comentario = await this.commentModel.create({
      produtoId,
      usuarioId,
      usuario: usuario.nome,
      texto: dto.texto.trim(),
      estrelas: dto.estrelas,
    });

    return this.paraResposta(comentario);
  }

  private validarProdutoId(produtoId: string): void {
    if (!ID_VALIDO.test(produtoId)) {
      throw new NotFoundException('Jogo não encontrado.');
    }
  }

  private paraResposta(comentario: CommentDocument) {
    return {
      id: comentario._id.toString(),
      produtoId: comentario.produtoId,
      usuario: comentario.usuario,
      texto: comentario.texto,
      estrelas: comentario.estrelas,
      data: comentario.createdAt,
    };
  }
}
