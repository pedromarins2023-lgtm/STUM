import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import { LibraryService } from '../library/library.service.js';
import { UsersService } from '../users/users.service.js';
import { Friendship } from './friendship.schema.js';

@Injectable()
export class FriendsService {
  constructor(
    @InjectModel(Friendship.name)
    private readonly friendshipModel: Model<Friendship>,
    private readonly usersService: UsersService,
    private readonly libraryService: LibraryService,
  ) {}

  async buscar(usuarioId: string, termo: string) {
    const usuarios = await this.usersService.buscarPorNome(termo, usuarioId);
    if (usuarios.length === 0) {
      return [];
    }

    const outrosIds = usuarios.map((usuario) => usuario.id as string);
    const relacoes = await this.friendshipModel
      .find({
        $or: [
          { usuarioA: usuarioId, usuarioB: { $in: outrosIds } },
          { usuarioB: usuarioId, usuarioA: { $in: outrosIds } },
        ],
      })
      .exec();
    const porUsuario = new Map(
      relacoes.map((relacao) => {
        const outroId =
          relacao.usuarioA === usuarioId
            ? relacao.usuarioB
            : relacao.usuarioA;
        const estado =
          relacao.status === 'aceita'
            ? 'amigo'
            : relacao.solicitanteId === usuarioId
              ? 'enviada'
              : 'recebida';

        return [
          outroId,
          {
            estado,
            solicitacaoId: relacao.id as string,
          },
        ];
      }),
    );

    return usuarios.map((usuario) => ({
      ...this.resumo(usuario),
      estadoAmizade: porUsuario.get(usuario.id as string)?.estado ?? 'nenhuma',
      solicitacaoId:
        porUsuario.get(usuario.id as string)?.solicitacaoId ?? null,
    }));
  }

  async listarSolicitacoes(usuarioId: string) {
    const [recebidas, enviadas] = await Promise.all([
      this.friendshipModel
        .find({ destinatarioId: usuarioId, status: 'pendente' })
        .sort({ createdAt: -1 })
        .exec(),
      this.friendshipModel
        .find({ solicitanteId: usuarioId, status: 'pendente' })
        .sort({ createdAt: -1 })
        .exec(),
    ]);

    const usuarios = await this.usersService.buscarResumosPorIds([
      ...recebidas.map((solicitacao) => solicitacao.solicitanteId),
      ...enviadas.map((solicitacao) => solicitacao.destinatarioId),
    ]);
    const porId = new Map(
      usuarios.map((usuario) => [usuario.id as string, this.resumo(usuario)]),
    );

    return {
      recebidas: recebidas.flatMap((solicitacao) => {
        const usuario = porId.get(solicitacao.solicitanteId);
        return usuario
          ? [{ id: solicitacao.id as string, usuario }]
          : [];
      }),
      enviadas: enviadas.flatMap((solicitacao) => {
        const usuario = porId.get(solicitacao.destinatarioId);
        return usuario
          ? [{ id: solicitacao.id as string, usuario }]
          : [];
      }),
    };
  }

  async listarAmigos(usuarioId: string) {
    const relacoes = await this.friendshipModel
      .find({
        status: 'aceita',
        $or: [{ usuarioA: usuarioId }, { usuarioB: usuarioId }],
      })
      .sort({ updatedAt: -1 })
      .exec();

    const outrosIds = relacoes.map((relacao) =>
      relacao.usuarioA === usuarioId ? relacao.usuarioB : relacao.usuarioA,
    );
    const usuarios = await this.usersService.buscarResumosPorIds(outrosIds);

    return usuarios.map((usuario) => this.resumo(usuario));
  }

  async verPerfil(usuarioId: string) {
    this.validarObjectId(usuarioId);

    const usuario = await this.usersService.buscarPorId(usuarioId);
    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return {
      ...this.resumo(usuario),
      jogos: await this.libraryService.listarParaPerfil(usuarioId),
    };
  }

  async solicitar(solicitanteId: string, destinatarioId: string) {
    this.validarObjectId(destinatarioId);

    if (solicitanteId === destinatarioId) {
      throw new BadRequestException('Não é possível adicionar a si mesmo.');
    }

    const destinatario =
      await this.usersService.buscarPorId(destinatarioId);
    if (!destinatario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const [usuarioA, usuarioB] = [solicitanteId, destinatarioId].sort();
    const existente = await this.friendshipModel
      .findOne({ usuarioA, usuarioB })
      .exec();

    if (existente?.status === 'aceita') {
      throw new ConflictException('Vocês já são amigos.');
    }

    if (existente?.status === 'pendente') {
      throw new ConflictException(
        existente.solicitanteId === solicitanteId
          ? 'A solicitação já foi enviada.'
          : 'Você já recebeu uma solicitação dessa pessoa.',
      );
    }

    try {
      await this.friendshipModel.create({
        usuarioA,
        usuarioB,
        solicitanteId,
        destinatarioId,
        status: 'pendente',
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException('Já existe uma solicitação de amizade.');
      }
      throw error;
    }

    return { message: 'Solicitação de amizade enviada.' };
  }

  async aceitar(usuarioId: string, solicitacaoId: string) {
    this.validarObjectId(solicitacaoId);

    const solicitacao = await this.friendshipModel
      .findOneAndUpdate(
        {
          _id: solicitacaoId,
          destinatarioId: usuarioId,
          status: 'pendente',
        },
        { $set: { status: 'aceita' } },
        { new: true },
      )
      .exec();

    if (!solicitacao) {
      throw new NotFoundException('Solicitação não encontrada.');
    }

    return { message: 'Solicitação aceita. Vocês agora são amigos.' };
  }

  async recusar(usuarioId: string, solicitacaoId: string) {
    this.validarObjectId(solicitacaoId);

    const resultado = await this.friendshipModel
      .deleteOne({
        _id: solicitacaoId,
        destinatarioId: usuarioId,
        status: 'pendente',
      })
      .exec();

    if (resultado.deletedCount !== 1) {
      throw new NotFoundException('Solicitação não encontrada.');
    }

    return { message: 'Solicitação recusada.' };
  }

  private resumo(usuario: { id: string; nome: string; fotoPerfil?: string }) {
    return {
      id: usuario.id,
      nome: usuario.nome,
      fotoPerfil: usuario.fotoPerfil ?? null,
    };
  }

  private validarObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Identificador de usuário inválido.');
    }
  }
}
