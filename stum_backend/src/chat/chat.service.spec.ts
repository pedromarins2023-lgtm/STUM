import { ForbiddenException } from '@nestjs/common';
import type { Model } from 'mongoose';
import { Types } from 'mongoose';
import { Friendship } from '../friends/friendship.schema.js';
import { ChatMessage } from './chat-message.schema.js';
import { ChatService } from './chat.service.js';

describe('ChatService', () => {
  const usuarioId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
  const amigoId = 'bbbbbbbbbbbbbbbbbbbbbbbb';
  const mensagemId = 'cccccccccccccccccccccccc';
  const conversaId = `${usuarioId}:${amigoId}`;

  let messageModel: {
    find: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    updateMany: ReturnType<typeof vi.fn>;
    aggregate: ReturnType<typeof vi.fn>;
  };
  let friendshipModel: {
    findOne: ReturnType<typeof vi.fn>;
    countDocuments: ReturnType<typeof vi.fn>;
  };
  let service: ChatService;

  const consulta = (resultado: unknown) => ({
    sort: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(resultado),
  });

  beforeEach(() => {
    messageModel = {
      find: vi.fn().mockReturnValue(consulta([])),
      aggregate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue([]) }),
      create: vi.fn().mockResolvedValue({
        id: mensagemId,
        remetenteId: usuarioId,
        destinatarioId: amigoId,
        texto: 'Oi!',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      }),
      updateMany: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ modifiedCount: 2 }),
      }),
    };
    friendshipModel = {
      findOne: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ status: 'aceita' }),
      }),
      countDocuments: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(1),
      }),
    };
    service = new ChatService(
      messageModel as unknown as Model<ChatMessage>,
      friendshipModel as unknown as Model<Friendship>,
    );
  });

  it('only allows messages between accepted friends', async () => {
    friendshipModel.findOne.mockReturnValue({
      exec: vi.fn().mockResolvedValue(null),
    });

    await expect(
      service.enviar(usuarioId, amigoId, 'Oi!'),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(messageModel.create).not.toHaveBeenCalled();
  });

  it('persists trimmed messages under the canonical conversation', async () => {
    await expect(
      service.enviar(usuarioId, amigoId, '  Oi!  '),
    ).resolves.toMatchObject({
      id: mensagemId,
      remetenteId: usuarioId,
      destinatarioId: amigoId,
      texto: 'Oi!',
    });

    expect(friendshipModel.findOne).toHaveBeenCalledWith({
      usuarioA: usuarioId,
      usuarioB: amigoId,
      status: 'aceita',
    });
    expect(messageModel.create).toHaveBeenCalledWith({
      conversaId,
      remetenteId: usuarioId,
      destinatarioId: amigoId,
      texto: 'Oi!',
    });
  });

  it('loads only messages after the polling cursor', async () => {
    const message = {
      id: mensagemId,
      remetenteId: amigoId,
      destinatarioId: usuarioId,
      texto: 'Oi!',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    };
    messageModel.find.mockReturnValue(consulta([message]));

    await expect(
      service.listar(usuarioId, amigoId, mensagemId),
    ).resolves.toEqual([
      {
        id: mensagemId,
        remetenteId: amigoId,
        destinatarioId: usuarioId,
        texto: 'Oi!',
        enviadoEm: message.createdAt,
      },
    ]);

    expect(messageModel.find).toHaveBeenCalledWith({
      conversaId,
      _id: { $gt: new Types.ObjectId(mensagemId) },
    });
  });

  it('marks only received messages up to the visible message as read', async () => {
    await expect(
      service.marcarLidas(usuarioId, amigoId, mensagemId),
    ).resolves.toEqual({ marcadasLidas: 2 });

    expect(messageModel.updateMany).toHaveBeenCalledWith(
      {
        conversaId,
        remetenteId: amigoId,
        destinatarioId: usuarioId,
        lidaEm: null,
        _id: { $lte: new Types.ObjectId(mensagemId) },
      },
      { $set: { lidaEm: expect.any(Date) } },
    );
  });

  it('combines unread messages and received friend requests into the badge summary', async () => {
    messageModel.aggregate.mockReturnValue({
      exec: vi.fn().mockResolvedValue([
        { _id: amigoId, quantidade: 2 },
        { _id: 'dddddddddddddddddddddddd', quantidade: 1 },
      ]),
    });

    await expect(service.notificacoes(usuarioId)).resolves.toEqual({
      mensagensNaoLidas: 3,
      mensagensPorAmigo: {
        [amigoId]: 2,
        dddddddddddddddddddddddd: 1,
      },
      solicitacoesRecebidas: 1,
      total: 4,
    });
    expect(friendshipModel.countDocuments).toHaveBeenCalledWith({
      destinatarioId: usuarioId,
      status: 'pendente',
    });
  });
});
