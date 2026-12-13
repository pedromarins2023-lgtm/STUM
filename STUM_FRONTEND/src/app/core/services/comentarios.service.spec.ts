import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ComentariosService } from './comentarios.service';

describe('ComentariosService', () => {
  let service: ComentariosService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ComentariosService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ComentariosService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('lists comments for a game from the backend', () => {
    const produtoId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
    const comentarios = [
      {
        id: 'comentario-1',
        produtoId,
        usuario: 'Ana',
        texto: 'Muito bom!',
        estrelas: 5,
        data: '2026-01-01T00:00:00.000Z',
      },
    ];

    service.listar(produtoId).subscribe((resultado) => {
      expect(resultado).toEqual(comentarios);
    });

    const requisicao = httpController.expectOne(
      `http://localhost:3000/produtos/${produtoId}/comentarios`,
    );
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(comentarios);
  });

  it('sends only review text and stars when creating a comment', () => {
    const produtoId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
    const comentario = {
      id: 'comentario-1',
      produtoId,
      usuario: 'Ana',
      texto: 'Muito bom!',
      estrelas: 5,
      data: '2026-01-01T00:00:00.000Z',
    };

    service.adicionar(produtoId, 'Muito bom!', 5).subscribe((resultado) => {
      expect(resultado).toEqual(comentario);
    });

    const requisicao = httpController.expectOne(
      `http://localhost:3000/produtos/${produtoId}/comentarios`,
    );
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      texto: 'Muito bom!',
      estrelas: 5,
    });
    requisicao.flush(comentario);
  });
});
