import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError } from 'rxjs';

import { ProdutosService } from './produtos.service';

describe('ProdutosService', () => {

  let service: ProdutosService;

  const httpMock = {
    get: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();

    httpMock.get.mockReturnValue(
      of({})
    );

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    service = TestBed.inject(
      ProdutosService
    );
  });


  // =========================================================
  // CRIAÇÃO
  // =========================================================

  it('deve criar o serviço', () => {
    expect(service).toBeTruthy();
  });


  // =========================================================
  // PRODUTOS
  // =========================================================

  it('deve possuir produtos inicialmente', () => {
    expect(
      service.produtos().length
    ).toBeGreaterThan(0);
  });

  it('deve possuir GTA V na lista de produtos', () => {
    const gta = service.produtos().find(
      produto => produto.nome === 'GTA V'
    );

    expect(gta).toBeTruthy();
  });

  it('deve iniciar carregandoSteam como false', () => {
    expect(
      service.carregandoSteam()
    ).toBe(false);
  });


  // =========================================================
  // ALTERAÇÃO DE PREÇO
  // =========================================================

  it('deve alterar o preço de um produto existente', () => {
    const produto = service.produtos()[0];

    service.alterarPreco(
      produto.nome,
      999.99
    );

    const produtoAlterado =
      service.produtos().find(
        item => item.nome === produto.nome
      );

    expect(
      produtoAlterado?.preco
    ).toBe(999.99);
  });

  it('não deve alterar o preço dos outros produtos', () => {
    const produtosAntes = service.produtos();

    const produtoAlvo = produtosAntes[0];

    service.alterarPreco(
      produtoAlvo.nome,
      999.99
    );

    const produtosDepois = service.produtos();

    produtosAntes.slice(1).forEach(produto => {
      const produtoAtual =
        produtosDepois.find(
          item => item.nome === produto.nome
        );

      expect(
        produtoAtual?.preco
      ).toBe(produto.preco);
    });
  });

  it('não deve alterar produto inexistente', () => {
    const produtosAntes = service.produtos();

    service.alterarPreco(
      'Produto que não existe',
      999.99
    );

    expect(
      service.produtos()
    ).toEqual(produtosAntes);
  });


  // =========================================================
  // TAGS DA STEAM
  // =========================================================

  it('deve traduzir tags conhecidas da Steam', () => {
    const detalhes = {
      genres: [
        {
          description: 'Action'
        }
      ],
      categories: [
        {
          description: 'Single-player'
        },
        {
          description: 'Multi-player'
        },
        {
          description: 'Co-op'
        }
      ]
    };

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    expect(resultado).toContain(
      'Action'
    );

    expect(resultado).toContain(
      'Um jogador'
    );

    expect(resultado).toContain(
      'Multijogador'
    );

    expect(resultado).toContain(
      'Cooperativo'
    );
  });

  it('deve traduzir recursos adicionais da Steam', () => {
    const detalhes = {
      genres: [],
      categories: [
        {
          description: 'Online Co-op'
        }
      ]
    };

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    expect(resultado).toContain(
      'Cooperativo online'
    );
  });

  it('deve manter tags desconhecidas', () => {
    const detalhes = {
      genres: [
        {
          description: 'RPG'
        }
      ],
      categories: [
        {
          description: 'Something New'
        }
      ]
    };

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    expect(resultado).toContain(
      'RPG'
    );

    expect(resultado).toContain(
      'Something New'
    );
  });

  it('deve limitar as tags a 5 itens', () => {
    const detalhes = {
      genres: [
        {
          description: 'Action'
        },
        {
          description: 'Adventure'
        },
        {
          description: 'RPG'
        },
        {
          description: 'Strategy'
        },
        {
          description: 'Simulation'
        },
        {
          description: 'Sports'
        }
      ],
      categories: [
        {
          description: 'Single-player'
        }
      ]
    };

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    expect(
      resultado.length
    ).toBeLessThanOrEqual(5);
  });

  it('deve remover recursos internos da Steam', () => {
    const detalhes = {
      genres: [
        {
          description: 'Action'
        }
      ],
      categories: [
        {
          description: 'Steam Achievements'
        },
        {
          description: 'Steam Cloud'
        },
        {
          description: 'Remote Play Together'
        },
        {
          description: 'Family Sharing'
        },
        {
          description: 'Trading Cards'
        },
        {
          description: 'Workshop'
        }
      ]
    };

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    expect(resultado).not.toContain(
      'Steam Achievements'
    );

    expect(resultado).not.toContain(
      'Steam Cloud'
    );

    expect(resultado).not.toContain(
      'Remote Play Together'
    );

    expect(resultado).not.toContain(
      'Family Sharing'
    );

    expect(resultado).not.toContain(
      'Trading Cards'
    );

    expect(resultado).not.toContain(
      'Workshop'
    );
  });

  it('deve remover tags duplicadas', () => {
    const detalhes = {
      genres: [
        {
          description: 'Action'
        },
        {
          description: 'Action'
        }
      ],
      categories: [
        {
          description: 'Action'
        }
      ]
    };

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    const quantidadeAction =
      resultado.filter(
        (tag: string) => tag === 'Action'
      ).length;

    expect(
      quantidadeAction
    ).toBe(1);
  });

  it('deve funcionar sem gêneros ou categorias', () => {
    const detalhes = {};

    const resultado = (
      service as any
    ).obterTagsSteam(detalhes);

    expect(resultado).toEqual([]);
  });


  // =========================================================
  // FILTRO DE RECURSOS DA STEAM
  // =========================================================

  it('deve identificar recursos internos da Steam', () => {
    const ehRecurso =
      (service as any).ehRecursoDaSteam;

    expect(
      ehRecurso('Steam Achievements')
    ).toBe(true);

    expect(
      ehRecurso('Steam Cloud')
    ).toBe(true);

    expect(
      ehRecurso('Controller Support')
    ).toBe(true);

    expect(
      ehRecurso('Family Sharing')
    ).toBe(true);

    expect(
      ehRecurso('Remote Play Together')
    ).toBe(true);
  });

  it('deve aceitar tags que não são recursos internos da Steam', () => {
    const ehRecurso =
      (service as any).ehRecursoDaSteam;

    expect(
      ehRecurso('Action')
    ).toBe(false);

    expect(
      ehRecurso('Adventure')
    ).toBe(false);

    expect(
      ehRecurso('RPG')
    ).toBe(false);
  });


  // =========================================================
  // LIMPEZA DE DESCRIÇÃO
  // =========================================================

  it('deve limpar HTML e entidades da descrição', () => {
    const limparDescricao =
      (service as any).limparDescricao;

    const resultado = limparDescricao(
      '<p>Este é um jogo&nbsp;incrível &amp; divertido.</p>'
    );

    expect(resultado).toBe(
      'Este é um jogo incrível & divertido.'
    );
  });

  it('deve remover espaços extras da descrição', () => {
    const limparDescricao =
      (service as any).limparDescricao;

    const resultado = limparDescricao(
      '   Texto     com      espaços   '
    );

    expect(resultado).toBe(
      'Texto com espaços'
    );
  });

  it('deve decodificar aspas e apóstrofos', () => {
    const limparDescricao =
      (service as any).limparDescricao;

    const resultado = limparDescricao(
      '&quot;Jogo&quot; &#39;incrível&#39;'
    );

    expect(resultado).toBe(
      '"Jogo" \'incrível\''
    );
  });


  // =========================================================
  // HTTP
  // =========================================================

  it('deve realizar requisições para a Steam', () => {
    expect(
      httpMock.get
    ).toHaveBeenCalled();
  });


  // =========================================================
  // ENRIQUECIMENTO COM STEAM
  // =========================================================

  it('deve enriquecer um produto quando a Steam retorna detalhes', () => {

    httpMock.get.mockReset();

    httpMock.get.mockReturnValue(
      of({
        271590: {
          success: true,

          data: {
            name: 'GTA V',

            header_image:
              'https://steam.test/gta.jpg',

            short_description:
              'GTA V',

            genres: [
              {
                description: 'Action'
              }
            ],

            categories: [
              {
                description: 'Single-player'
              }
            ],

            screenshots: [
              {
                path_thumbnail:
                  'thumb.jpg',

                path_full:
                  'full.jpg'
              }
            ],

            movies: [
              {
                mp4: {
                  max:
                    'https://steam.test/trailer.mp4'
                }
              }
            ]
          }
        }
      })
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    const novoService =
      TestBed.inject(
        ProdutosService
      );

    const gta =
      novoService.produtos().find(
        produto => produto.nome === 'GTA V'
      );

    expect(
      gta?.imagem
    ).toBe(
      'https://steam.test/gta.jpg'
    );

    expect(
      gta?.imagens
    ).toContain(
      'https://steam.test/gta.jpg'
    );

    expect(
      gta?.imagens
    ).toContain(
      'full.jpg'
    );

    expect(
      gta?.tags
    ).toContain(
      'Um jogador'
    );

    expect(
      gta?.trailerUrl
    ).toBe(
      'https://steam.test/trailer.mp4'
    );
  });


  // =========================================================
  // TRAILER 480
  // =========================================================

  it('deve usar o trailer 480 quando max não estiver disponível', () => {

    httpMock.get.mockReset();

    httpMock.get.mockReturnValue(
      of({
        271590: {
          success: true,

          data: {
            movies: [
              {
                mp4: {
                  '480':
                    'trailer-480.mp4'
                }
              }
            ]
          }
        }
      })
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    const novoService =
      TestBed.inject(
        ProdutosService
      );

    const gta =
      novoService.produtos().find(
        produto => produto.nome === 'GTA V'
      );

    expect(
      gta?.trailerUrl
    ).toBe(
      'trailer-480.mp4'
    );
  });


  // =========================================================
  // TRAILER DASH
  // =========================================================

  it('deve usar dash_h264 quando max e 480 não estiverem disponíveis', () => {

    httpMock.get.mockReset();

    httpMock.get.mockReturnValue(
      of({
        271590: {
          success: true,

          data: {
            movies: [
              {
                dash_h264:
                  'trailer-dash.mp4'
              }
            ]
          }
        }
      })
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    const novoService =
      TestBed.inject(
        ProdutosService
      );

    const gta =
      novoService.produtos().find(
        produto => produto.nome === 'GTA V'
      );

    expect(
      gta?.trailerUrl
    ).toBe(
      'trailer-dash.mp4'
    );
  });


  // =========================================================
  // ERRO NA STEAM
  // =========================================================

  it('deve manter os produtos originais quando houver erro', () => {

    httpMock.get.mockReset();

    httpMock.get.mockReturnValue(
      throwError(
        () => new Error('Erro na Steam')
      )
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    const novoService =
      TestBed.inject(
        ProdutosService
      );

    expect(
      novoService.produtos().length
    ).toBeGreaterThan(0);
  });

  it('deve marcar erroSteam quando nenhuma informação da Steam for obtida', () => {

    httpMock.get.mockReset();

    httpMock.get.mockReturnValue(
      of({})
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    const novoService =
      TestBed.inject(
        ProdutosService
      );

    expect(
      novoService.erroSteam()
    ).toBe(true);
  });


  // =========================================================
  // TRAILER ORIGINAL
  // =========================================================

  it('deve manter o trailer original quando a Steam não retornar trailer', () => {

    httpMock.get.mockReset();

    httpMock.get.mockReturnValue(
      of({
        271590: {
          success: true,

          data: {
            genres: [],
            categories: [],
            movies: []
          }
        }
      })
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        ProdutosService,
        {
          provide: HttpClient,
          useValue: httpMock
        }
      ]
    });

    const novoService =
      TestBed.inject(
        ProdutosService
      );

    const gta =
      novoService.produtos().find(
        produto => produto.nome === 'GTA V'
      );

    expect(
      gta?.trailerUrl
    ).toBe(
      'https://www.youtube.com/embed/QkkoHAzjnUs'
    );
  });


  // =========================================================
  // CARREGAMENTO
  // =========================================================

  it('deve finalizar o carregamento após a resposta da Steam', () => {

    expect(
      service.carregandoSteam()
    ).toBe(false);

  });

});