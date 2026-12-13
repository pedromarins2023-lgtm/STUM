import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PedidosService } from './pedidos.service';

describe('PedidosService', () => {
  let service: PedidosService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PedidosService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(PedidosService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('sends product IDs and payment method to create the order', () => {
    const pedido = {
      id: 'pedido-1',
      itens: [],
      total: 99.9,
      metodoPagamento: 'pix' as const,
      status: 'pago' as const,
      criadoEm: '2026-01-01T00:00:00.000Z',
    };

    service.criar(['produto-1'], 'pix').subscribe((resultado) => {
      expect(resultado).toEqual(pedido);
    });

    const requisicao = httpController.expectOne('http://localhost:3000/pedidos');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      produtoIds: ['produto-1'],
      metodoPagamento: 'pix',
    });
    requisicao.flush(pedido);
  });
});
