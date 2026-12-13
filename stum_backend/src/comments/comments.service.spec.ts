import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import type { Model } from 'mongoose';
import type { UsersService } from '../users/users.service.js';
import type { Product } from '../products/product.schema.js';
import { Comment, type CommentDocument } from './comment.schema.js';
import { CommentsService } from './comments.service.js';

describe('CommentsService', () => {
  const produtoId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
  const usuarioId = 'usuario-1';
  const data = new Date('2026-01-01T00:00:00.000Z');

  let commentModel: {
    create: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
  };
  let productModel: {
    findById: ReturnType<typeof vi.fn>;
  };
  let usersService: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let service: CommentsService;

  const consulta = (resultado: unknown) => ({
    sort: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(resultado),
  });

  const comentario = () =>
    ({
      _id: { toString: () => 'comentario-1' },
      produtoId,
      usuario: 'Ana',
      texto: 'Muito bom!',
      estrelas: 5,
      createdAt: data,
    }) as unknown as CommentDocument;

  beforeEach(() => {
    commentModel = {
      create: vi.fn().mockResolvedValue(comentario()),
      find: vi.fn().mockReturnValue(consulta([comentario()])),
    };
    productModel = {
      findById: vi.fn().mockReturnValue(consulta({ nome: 'Jogo A' })),
    };
    usersService = {
      buscarPorId: vi.fn().mockResolvedValue({ nome: 'Ana' }),
    };
    service = new CommentsService(
      commentModel as unknown as Model<Comment>,
      productModel as unknown as Model<Product>,
      usersService as unknown as UsersService,
    );
  });

  it('lists comments shared for the product', async () => {
    await expect(service.listar(produtoId)).resolves.toEqual([
      {
        id: 'comentario-1',
        produtoId,
        usuario: 'Ana',
        texto: 'Muito bom!',
        estrelas: 5,
        data,
      },
    ]);

    expect(commentModel.find).toHaveBeenCalledWith({ produtoId });
  });

  it('stores the authenticated user and their database name with the rating', async () => {
    await service.adicionar(produtoId, usuarioId, {
      texto: '  Muito bom!  ',
      estrelas: 5,
    });

    expect(commentModel.create).toHaveBeenCalledWith({
      produtoId,
      usuarioId,
      usuario: 'Ana',
      texto: 'Muito bom!',
      estrelas: 5,
    });
  });

  it('rejects comments for missing products', async () => {
    productModel.findById.mockReturnValue(consulta(null));

    await expect(
      service.adicionar(produtoId, usuarioId, {
        texto: 'Muito bom!',
        estrelas: 5,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(commentModel.create).not.toHaveBeenCalled();
  });

  it('rejects comments when the authenticated user no longer exists', async () => {
    usersService.buscarPorId.mockResolvedValue(null);

    await expect(
      service.adicionar(produtoId, usuarioId, {
        texto: 'Muito bom!',
        estrelas: 5,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(commentModel.create).not.toHaveBeenCalled();
  });
});
