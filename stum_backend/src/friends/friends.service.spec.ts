import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import type { Model } from 'mongoose';
import type { LibraryService } from '../library/library.service.js';
import type { UsersService } from '../users/users.service.js';
import { Friendship } from './friendship.schema.js';
import { FriendsService } from './friends.service.js';

describe('FriendsService', () => {
  const usuarioId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
  const outroUsuarioId = 'bbbbbbbbbbbbbbbbbbbbbbbb';
  const solicitacaoId = 'cccccccccccccccccccccccc';

  let friendshipModel: {
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    findOneAndUpdate: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  let usersService: {
    buscarPorNome: ReturnType<typeof vi.fn>;
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let libraryService: {
    listarParaPerfil: ReturnType<typeof vi.fn>;
  };
  let service: FriendsService;

  const consulta = (resultado: unknown) => ({
    sort: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(resultado),
  });

  beforeEach(() => {
    friendshipModel = {
      find: vi.fn().mockReturnValue(consulta([])),
      findOne: vi.fn().mockReturnValue(consulta(null)),
      findOneAndUpdate: vi.fn().mockReturnValue(consulta(null)),
      create: vi.fn().mockResolvedValue(undefined),
    };
    usersService = {
      buscarPorNome: vi.fn().mockResolvedValue([]),
      buscarPorId: vi.fn().mockResolvedValue(null),
    };
    libraryService = {
      listarParaPerfil: vi.fn().mockResolvedValue([]),
    };
    service = new FriendsService(
      friendshipModel as unknown as Model<Friendship>,
      usersService as unknown as UsersService,
      libraryService as unknown as LibraryService,
    );
  });

  it('maps incoming requests into searchable user results', async () => {
    usersService.buscarPorNome.mockResolvedValue([
      { id: outroUsuarioId, nome: 'Bia', fotoPerfil: null },
    ]);
    friendshipModel.find.mockReturnValue(
      consulta([
        {
          id: solicitacaoId,
          usuarioA: usuarioId,
          usuarioB: outroUsuarioId,
          solicitanteId: outroUsuarioId,
          status: 'pendente',
        },
      ]),
    );

    await expect(service.buscar(usuarioId, 'Bia')).resolves.toEqual([
      {
        id: outroUsuarioId,
        nome: 'Bia',
        fotoPerfil: null,
        estadoAmizade: 'recebida',
        solicitacaoId,
      },
    ]);
  });

  it('rejects friend requests to the authenticated user themselves', async () => {
    await expect(service.solicitar(usuarioId, usuarioId)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(usersService.buscarPorId).not.toHaveBeenCalled();
    expect(friendshipModel.create).not.toHaveBeenCalled();
  });

  it('only accepts a pending request addressed to the authenticated user', async () => {
    await expect(
      service.aceitar(usuarioId, solicitacaoId),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(friendshipModel.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: solicitacaoId,
        destinatarioId: usuarioId,
        status: 'pendente',
      },
      { $set: { status: 'aceita' } },
      { new: true },
    );
  });

  it('returns a profile summary and public library games without account data', async () => {
    usersService.buscarPorId.mockResolvedValue({
      id: outroUsuarioId,
      nome: 'Bia',
      fotoPerfil: 'assets/avatar.png',
      email: 'bia@example.com',
    });
    libraryService.listarParaPerfil.mockResolvedValue([
      { id: 'jogo-1', nome: 'Jogo', imagem: 'jogo.png' },
    ]);

    await expect(service.verPerfil(outroUsuarioId)).resolves.toEqual({
      id: outroUsuarioId,
      nome: 'Bia',
      fotoPerfil: 'assets/avatar.png',
      jogos: [{ id: 'jogo-1', nome: 'Jogo', imagem: 'jogo.png' }],
    });
  });
});
