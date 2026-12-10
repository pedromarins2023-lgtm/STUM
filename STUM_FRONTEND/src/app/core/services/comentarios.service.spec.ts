import { TestBed } from '@angular/core/testing';
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from 'vitest';

import {
  ComentariosService,
  Comentario
} from './comentarios.service';

describe('ComentariosService', () => {
  let service: ComentariosService;

  const comentario1: Comentario = {
    id: '1',
    produtoNome: 'GTA V',
    usuario: 'Pedro',
    texto: 'Jogo muito bom!',
    estrelas: 5,
    data: '2026-09-17T10:00:00.000Z'
  };

  const comentario2: Comentario = {
    id: '2',
    produtoNome: 'Minecraft',
    usuario: 'João',
    texto: 'Muito divertido!',
    estrelas: 4,
    data: '2026-09-17T11:00:00.000Z'
  };

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    service = TestBed.inject(ComentariosService);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  // =========================================================
  // CRIAÇÃO DO SERVIÇO
  // =========================================================

  it('deve criar o serviço', () => {
    expect(service).toBeTruthy();
  });

  // =========================================================
  // CARREGAR COMENTÁRIOS
  // =========================================================

  it('deve iniciar com lista vazia quando não existem comentários no localStorage', () => {
    expect(service.comentarios()).toEqual([]);
    expect(service.totalComentarios()).toBe(0);
  });

  it('deve carregar os comentários salvos no localStorage', () => {
    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1,
        comentario2
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    expect(novoService.comentarios()).toEqual([
      comentario1,
      comentario2
    ]);

    expect(novoService.totalComentarios()).toBe(2);
  });

  it('deve retornar lista vazia quando o JSON do localStorage é inválido', () => {
    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    localStorage.setItem(
      'stum.comentarios',
      'JSON_INVALIDO'
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    expect(novoService.comentarios()).toEqual([]);
    expect(novoService.totalComentarios()).toBe(0);

    expect(consoleSpy).toHaveBeenCalled();
  });

  // =========================================================
  // ADICIONAR COMENTÁRIO
  // =========================================================

  it('deve adicionar um novo comentário', () => {
    const randomUUIDSpy = vi
      .spyOn(crypto, 'randomUUID')
      .mockReturnValue(
        '123e4567-e89b-12d3-a456-426614174000'
      );

    service.adicionar(
      'GTA V',
      'Pedro',
      'Excelente jogo!',
      5
    );

    expect(service.comentarios()).toHaveLength(1);

    const comentario =
      service.comentarios()[0];

    expect(comentario.id).toBe(
      '123e4567-e89b-12d3-a456-426614174000'
    );

    expect(comentario.produtoNome).toBe('GTA V');
    expect(comentario.usuario).toBe('Pedro');
    expect(comentario.texto).toBe('Excelente jogo!');
    expect(comentario.estrelas).toBe(5);
    expect(comentario.data).toBeTruthy();

    expect(randomUUIDSpy).toHaveBeenCalled();
  });

  it('deve colocar o novo comentário no início da lista', () => {
    vi.spyOn(crypto, 'randomUUID')
      .mockReturnValue(
        '123e4567-e89b-12d3-a456-426614174001'
      );

    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    novoService.adicionar(
      'Minecraft',
      'João',
      'Muito bom!',
      4
    );

    expect(
      novoService.comentarios()
    ).toHaveLength(2);

    expect(
      novoService.comentarios()[0].id
    ).toBe(
      '123e4567-e89b-12d3-a456-426614174001'
    );

    expect(
      novoService.comentarios()[1].id
    ).toBe('1');
  });

  it('deve salvar o comentário no localStorage ao adicionar', () => {
    vi.spyOn(crypto, 'randomUUID')
      .mockReturnValue(
        '123e4567-e89b-12d3-a456-426614174002'
      );

    service.adicionar(
      'GTA V',
      'Pedro',
      'Ótimo!',
      5
    );

    const dados =
      localStorage.getItem(
        'stum.comentarios'
      );

    expect(dados).not.toBeNull();

    const comentariosSalvos =
      JSON.parse(dados!);

    expect(comentariosSalvos).toHaveLength(1);

    expect(
      comentariosSalvos[0].id
    ).toBe(
      '123e4567-e89b-12d3-a456-426614174002'
    );
  });

  // =========================================================
  // COMENTÁRIOS DO PRODUTO
  // =========================================================

  it('deve retornar somente os comentários do produto informado', () => {
    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1,
        comentario2
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    const resultado =
      novoService.comentariosDoProduto(
        'GTA V'
      );

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toEqual(
      comentario1
    );
  });

  it('deve retornar lista vazia quando o produto não possui comentários', () => {
    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    const resultado =
      novoService.comentariosDoProduto(
        'Minecraft'
      );

    expect(resultado).toEqual([]);
  });

  // =========================================================
  // REMOVER COMENTÁRIO
  // =========================================================

  it('deve remover um comentário pelo id', () => {
    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1,
        comentario2
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    novoService.remover('1');

    expect(
      novoService.comentarios()
    ).toEqual([
      comentario2
    ]);

    expect(
      novoService.totalComentarios()
    ).toBe(1);
  });

  it('deve salvar a lista atualizada no localStorage ao remover', () => {
    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1,
        comentario2
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    novoService.remover('1');

    const dados =
      localStorage.getItem(
        'stum.comentarios'
      );

    expect(dados).not.toBeNull();

    const comentariosSalvos =
      JSON.parse(dados!);

    expect(comentariosSalvos).toEqual([
      comentario2
    ]);
  });

  it('não deve remover outros comentários quando o id não existe', () => {
    localStorage.setItem(
      'stum.comentarios',
      JSON.stringify([
        comentario1,
        comentario2
      ])
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [ComentariosService]
    });

    const novoService =
      TestBed.inject(ComentariosService);

    novoService.remover(
      'id-inexistente'
    );

    expect(
      novoService.comentarios()
    ).toEqual([
      comentario1,
      comentario2
    ]);

    expect(
      novoService.totalComentarios()
    ).toBe(2);
  });
});