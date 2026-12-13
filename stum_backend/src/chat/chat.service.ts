import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import { Friendship } from '../friends/friendship.schema.js';
import {
  ChatMessage,
  type ChatMessageDocument,
} from './chat-message.schema.js';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(ChatMessage.name)
    private readonly messageModel: Model<ChatMessage>,
    @InjectModel(Friendship.name)
    private readonly friendshipModel: Model<Friendship>,
  ) {}

  async listar(usuarioId: string, amigoId: string, apos?: string) {
    const conversaId = await this.validarConversa(usuarioId, amigoId);
    const filtro: Record<string, unknown> = { conversaId };

    if (apos) {
      if (!Types.ObjectId.isValid(apos)) {
        throw new BadRequestException('Identificador de mensagem inválido.');
      }
      filtro._id = { $gt: new Types.ObjectId(apos) };
    }

    const mensagens = await this.messageModel
      .find(filtro)
      .sort({ _id: apos ? 1 : -1 })
      .limit(100)
      .exec();
    const ordenadas = apos ? mensagens : mensagens.reverse();

    return ordenadas.map((mensagem) => this.paraResposta(mensagem));
  }

  async enviar(usuarioId: string, amigoId: string, texto: string) {
    const conversaId = await this.validarConversa(usuarioId, amigoId);
    const textoLimpo = texto.trim();

    if (!textoLimpo || textoLimpo.length > 2000) {
      throw new BadRequestException(
        'A mensagem deve ter entre 1 e 2000 caracteres.',
      );
    }

    const mensagem = await this.messageModel.create({
      conversaId,
      remetenteId: usuarioId,
      destinatarioId: amigoId,
      texto: textoLimpo,
    });

    return this.paraResposta(mensagem);
  }

  private async validarConversa(
    usuarioId: string,
    amigoId: string,
  ): Promise<string> {
    if (!Types.ObjectId.isValid(amigoId)) {
      throw new BadRequestException('Identificador de usuário inválido.');
    }

    if (usuarioId === amigoId) {
      throw new BadRequestException('Não é possível conversar consigo mesmo.');
    }

    const [usuarioA, usuarioB] = [usuarioId, amigoId].sort();
    const amizade = await this.friendshipModel
      .findOne({ usuarioA, usuarioB, status: 'aceita' })
      .exec();

    if (!amizade) {
      throw new ForbiddenException(
        'Só é possível conversar com amizades aceitas.',
      );
    }

    return `${usuarioA}:${usuarioB}`;
  }

  private paraResposta(mensagem: ChatMessageDocument) {
    return {
      id: mensagem.id,
      remetenteId: mensagem.remetenteId,
      destinatarioId: mensagem.destinatarioId,
      texto: mensagem.texto,
      enviadoEm: mensagem.createdAt,
    };
  }
}
