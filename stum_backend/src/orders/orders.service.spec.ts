import { BadRequestException, ConflictException } from '@nestjs/common';
import type { Model } from 'mongoose';
import { LibraryService } from '../library/library.service.js';
import type { Product } from '../products/product.schema.js';
import type { Order } from './order.schema.js';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  const primeiroId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
  const segundoId = 'bbbbbbbbbbbbbbbbbbbbbbbb';
  const usuarioId = 'usuario-1';

  let orderModel: {
    create: ReturnType<typeof vi.fn>;
    findByIdAndDelete: ReturnType<typeof vi.fn>;
  };
  let productModel: {
    find: ReturnType<typeof vi.fn>;
  };
  let libraryService: {
    adicionar: ReturnType<typeof vi.fn>;
    jogosJaPossuidos: ReturnType<typeof vi.fn>;
    removerDoPedido: ReturnType<typeof vi.fn>;
  };
  let service: OrdersService;

  const consulta = <T>(resultado: T) => ({
    sort: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(resultado),
  });

  const produto = (id: string, nome: string, preco: number) =>
    ({
      _id: { toString: () => id },
      nome,
      preco,
      imagem: `${nome}.jpg`,
    }) as unknown as Product;

  beforeEach(() => {
    orderModel = {
      create: vi.fn().mockResolvedValue({
        _id: { toString: () => 'pedido-1' },
        id: 'pedido-1',
        itens: [
          {
            produtoId: primeiroId,
            nome: 'Jogo A',
            preco: 19.99,
            imagem: 'Jogo A.jpg',
          },
          {
            produtoId: segundoId,
            nome: 'Jogo B',
            preco: 10,
            imagem: 'Jogo B.jpg',
          },
        ],
        total: 29.99,
        metodoPagamento: 'pix',
        status: 'pago',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      }),
      findByIdAndDelete: vi.fn().mockReturnValue(consulta(null)),
    };
    productModel = {
      find: vi
        .fn()
        .mockReturnValue(
          consulta([
            produto(segundoId, 'Jogo B', 10),
            produto(primeiroId, 'Jogo A', 19.99),
          ]),
        ),
    };
    libraryService = {
      adicionar: vi.fn().mockResolvedValue(undefined),
      jogosJaPossuidos: vi.fn().mockResolvedValue([]),
      removerDoPedido: vi.fn().mockResolvedValue(undefined),
    };
    service = new OrdersService(
      orderModel as unknown as Model<Order>,
      productModel as unknown as Model<Product>,
      libraryService as unknown as LibraryService,
    );
  });

  it('creates an order using database prices and preserves cart order', async () => {
    const resultado = await service.criar(usuarioId, {
      produtoIds: [primeiroId.toUpperCase(), segundoId],
      metodoPagamento: 'pix',
    });

    expect(orderModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        usuarioId,
        itens: [
          {
            produtoId: primeiroId,
            nome: 'Jogo A',
            preco: 19.99,
            imagem: 'Jogo A.jpg',
          },
          {
            produtoId: segundoId,
            nome: 'Jogo B',
            preco: 10,
            imagem: 'Jogo B.jpg',
          },
        ],
        total: 29.99,
      }),
    );
    expect(libraryService.adicionar).toHaveBeenCalledWith(
      usuarioId,
      'pedido-1',
      expect.any(Array),
    );
    expect(resultado.id).toBe('pedido-1');
  });

  it('rejects orders containing unavailable products without creating records', async () => {
    productModel.find.mockReturnValue(
      consulta([produto(primeiroId, 'Jogo A', 20)]),
    );

    await expect(
      service.criar(usuarioId, {
        produtoIds: [primeiroId, segundoId],
        metodoPagamento: 'pix',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(orderModel.create).not.toHaveBeenCalled();
    expect(libraryService.adicionar).not.toHaveBeenCalled();
  });

  it('rejects games already in the user library', async () => {
    productModel.find.mockReturnValue(
      consulta([produto(primeiroId, 'Jogo A', 19.99)]),
    );
    libraryService.jogosJaPossuidos.mockResolvedValue([primeiroId]);

    await expect(
      service.criar(usuarioId, {
        produtoIds: [primeiroId],
        metodoPagamento: 'pix',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(orderModel.create).not.toHaveBeenCalled();
  });

  it('rolls back the order and library items when adding a duplicate game', async () => {
    libraryService.adicionar.mockRejectedValue({ code: 11000 });

    await expect(
      service.criar(usuarioId, {
        produtoIds: [primeiroId, segundoId],
        metodoPagamento: 'pix',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(libraryService.removerDoPedido).toHaveBeenCalledWith('pedido-1');
    expect(orderModel.findByIdAndDelete).toHaveBeenCalledWith('pedido-1');
  });
});
