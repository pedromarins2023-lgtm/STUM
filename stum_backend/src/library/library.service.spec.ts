import type { Model } from 'mongoose';
import { LibraryItem } from './library-item.schema.js';
import { LibraryService } from './library.service.js';

describe('LibraryService', () => {
  it('lists only the requested user library with purchase details', async () => {
    const dataCompra = new Date('2026-01-01T00:00:00.000Z');
    const item = {
      produtoId: 'produto-1',
      nome: 'Jogo A',
      imagem: 'jogo-a.jpg',
      preco: 29.99,
      pedidoId: 'pedido-1',
      createdAt: dataCompra,
    };
    const consulta = {
      sort: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([item]),
    };
    const libraryModel = {
      find: vi.fn().mockReturnValue(consulta),
    };
    const service = new LibraryService(
      libraryModel as unknown as Model<LibraryItem>,
    );

    await expect(service.listar('usuario-1')).resolves.toEqual([
      {
        id: 'produto-1',
        nome: 'Jogo A',
        imagem: 'jogo-a.jpg',
        preco: 29.99,
        pedidoId: 'pedido-1',
        comprouEm: dataCompra,
      },
    ]);

    expect(libraryModel.find).toHaveBeenCalledWith({ usuarioId: 'usuario-1' });
    expect(consulta.sort).toHaveBeenCalledWith({ _id: 1 });
  });
});
