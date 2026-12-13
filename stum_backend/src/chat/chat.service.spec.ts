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
  };
  let friendshipModel: {
    findOne: ReturnType<typeof vi.fn>;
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
      create: vi.fn().mockResolvedValue({
        id: mensagemId,
        remetenteId: usuarioId,
        destinatarioId: amigoId,
        texto: 'Oi!',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      }),
    };
    friendshipModel = {
      findOne: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ status: 'aceita' }),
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
});
