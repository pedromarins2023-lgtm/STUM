import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BibliotecaService } from './biblioteca';

describe('BibliotecaService', () => {
  let service: BibliotecaService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BibliotecaService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(BibliotecaService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('loads the authenticated library from the backend', () => {
    const jogos = [
      {
        id: 'produto-1',
        nome: 'GTA V',
        imagem: 'gta-v.jpg',
        preco: 99.9,
        pedidoId: 'pedido-1',
        comprouEm: '2026-01-01T00:00:00.000Z',
      },
    ];

    service.listar().subscribe((resultado) => {
      expect(resultado).toEqual(jogos);
    });

    const requisicao = httpController.expectOne('http://localhost:3000/biblioteca');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(jogos);
  });
});
