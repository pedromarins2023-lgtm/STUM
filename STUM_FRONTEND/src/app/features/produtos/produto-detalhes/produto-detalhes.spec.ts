import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  provideRouter
} from '@angular/router';

import { ProdutoDetalhes } from './produto-detalhes';

import { ProdutosService } from '../../../core/services/produtos.service';
import { CarrinhoService } from '../../../core/services/carrinho.service';
import { ComentariosService } from '../../../core/services/comentarios.service';

describe('ProdutoDetalhes', () => {
  let component: ProdutoDetalhes;
  let fixture: ComponentFixture<ProdutoDetalhes>;

  let produtosServiceMock: any;
  let carrinhoServiceMock: any;
  let comentariosServiceMock: any;

  const produtoMock = {
    nome: 'GTA V',
    preco: 99.90,
    imagem: '/assets/gta-v.jpg',
    descricao: 'Um jogo de ação e aventura.',
    trailerUrl: 'https://www.youtube.com/embed/teste'
  };

  /*
   * Cria uma nova configuração de teste para cada cenário.
   */
  async function criarComponente(
    nomeProduto: string | null
  ) {
    TestBed.resetTestingModule();

    produtosServiceMock = {
      produtos: () => [produtoMock]
    };

    carrinhoServiceMock = {
      adicionar: vi.fn(),
      quantidade: vi.fn(() => 0),
      itens: vi.fn(() => []),
      total: vi.fn(() => 0)
    };

    comentariosServiceMock = {
      comentariosDoProduto: vi.fn(() => []),
      adicionar: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProdutoDetalhes],

      providers: [
        provideRouter([]),

        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: vi.fn(() => nomeProduto)
              }
            }
          }
        },

        {
          provide: ProdutosService,
          useValue: produtosServiceMock
        },

        {
          provide: CarrinhoService,
          useValue: carrinhoServiceMock
        },

        {
          provide: ComentariosService,
          useValue: comentariosServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProdutoDetalhes);
    component = fixture.componentInstance;

    await fixture.whenStable();
  }

  /*
   * Cada teste começa com GTA V.
   */
  beforeEach(async () => {
    await criarComponente('GTA V');
  });

  // =========================================================
  // CRIAÇÃO
  // =========================================================

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  // =========================================================
  // PRODUTO
  // =========================================================

  it('deve encontrar o produto pelo nome', () => {
    expect(component.produto()).toEqual(produtoMock);
  });

  it('deve retornar undefined quando o produto não existir', async () => {
    await criarComponente('Jogo inexistente');

    expect(component.produto()).toBeUndefined();
  });

  it('deve retornar undefined quando não houver nome do produto', async () => {
    await criarComponente(null);

    expect(component.produto()).toBeUndefined();
  });

  // =========================================================
  // TRAILER
  // =========================================================

  it('deve gerar uma URL segura para o trailer', () => {
    expect(component.trailerSeguro()).toBeTruthy();
  });

  it('deve retornar null para trailer quando não houver produto', async () => {
    await criarComponente('Jogo inexistente');

    expect(component.trailerSeguro()).toBeNull();
  });

  // =========================================================
  // ESTRELAS
  // =========================================================

  it('deve selecionar a quantidade de estrelas', () => {
    component.selecionarEstrelas(4);

    expect(component.estrelasSelecionadas()).toBe(4);
  });

  it('deve permitir selecionar cinco estrelas', () => {
    component.selecionarEstrelas(5);

    expect(component.estrelasSelecionadas()).toBe(5);
  });

  // =========================================================
  // COMENTÁRIOS
  // =========================================================

  it('deve mostrar erro quando tentar enviar comentário vazio', () => {
    component.novoComentario = '   ';

    component.enviarComentario();

    expect(component.mensagemErro()).toBe(
      'Escreva um comentário antes de enviar.'
    );

    expect(
      comentariosServiceMock.adicionar
    ).not.toHaveBeenCalled();
  });

  it('deve adicionar um comentário válido', () => {
    component.novoComentario = 'Jogo muito bom!';

    component.selecionarEstrelas(4);

    component.enviarComentario();

    expect(
      comentariosServiceMock.adicionar
    ).toHaveBeenCalledWith(
      'GTA V',
      'Usuário',
      'Jogo muito bom!',
      4
    );
  });

  it('deve limpar o formulário depois de enviar comentário', () => {
    component.novoComentario = 'Excelente jogo!';

    component.selecionarEstrelas(3);

    component.enviarComentario();

    expect(component.novoComentario).toBe('');
    expect(component.estrelasSelecionadas()).toBe(5);
    expect(component.mensagemErro()).toBe('');
  });

  it('não deve enviar comentário quando o produto não existir', async () => {
    await criarComponente('Jogo inexistente');

    component.novoComentario = 'Comentário teste';

    component.enviarComentario();

    expect(
      comentariosServiceMock.adicionar
    ).not.toHaveBeenCalled();
  });

  // =========================================================
  // USUÁRIO
  // =========================================================

  it('deve retornar Usuário quando não houver sessão', () => {
    localStorage.removeItem('stum.auth.session');

    expect(
      component.obterNomeUsuario()
    ).toBe('Usuário');
  });

  it('deve obter o nome do usuário da sessão', () => {
    localStorage.setItem(
      'stum.auth.session',
      JSON.stringify({
        user: {
          nome: 'Pedro'
        }
      })
    );

    expect(
      component.obterNomeUsuario()
    ).toBe('Pedro');

    localStorage.removeItem('stum.auth.session');
  });

  it('deve obter o nome quando ele estiver diretamente na sessão', () => {
    localStorage.setItem(
      'stum.auth.session',
      JSON.stringify({
        nome: 'Administrador'
      })
    );

    expect(
      component.obterNomeUsuario()
    ).toBe('Administrador');

    localStorage.removeItem('stum.auth.session');
  });

  it('deve retornar Usuário quando a sessão estiver inválida', () => {
    localStorage.setItem(
      'stum.auth.session',
      'sessao-invalida'
    );

    expect(
      component.obterNomeUsuario()
    ).toBe('Usuário');

    localStorage.removeItem('stum.auth.session');
  });

  // =========================================================
  // DATA
  // =========================================================

  it('deve formatar uma data', () => {
    const resultado = component.formatarData(
      '2026-09-10T15:30:00'
    );

    expect(resultado).toContain('/');
    expect(resultado).toContain(':');
  });

  // =========================================================
  // CARRINHO
  // =========================================================

  it('deve adicionar o produto ao carrinho', () => {
    component.adicionarAoCarrinho();

    expect(
      carrinhoServiceMock.adicionar
    ).toHaveBeenCalledWith({
      nome: 'GTA V',
      preco: 99.90,
      imagem: '/assets/gta-v.jpg'
    });
  });

  it('não deve adicionar ao carrinho quando o produto não existir', async () => {
    await criarComponente('Jogo inexistente');

    component.adicionarAoCarrinho();

    expect(
      carrinhoServiceMock.adicionar
    ).not.toHaveBeenCalled();
  });

  // =========================================================
  // COMENTÁRIOS DO PRODUTO
  // =========================================================

 it('deve buscar os comentários do produto', async () => {
  const comentariosMock = [
    {
      id: '1',
      usuario: 'Pedro',
      texto: 'Muito bom!',
      estrelas: 5,
      data: '2026-09-10T15:30:00'
    }
  ];

  // Cria o componente já com os comentários disponíveis
  await criarComponente('GTA V');

  comentariosServiceMock.comentariosDoProduto.mockReturnValue(
    comentariosMock
  );

  // Como o computed pode ter sido avaliado anteriormente,
  // criamos novamente o componente com o mock já configurado.
  TestBed.resetTestingModule();

  produtosServiceMock = {
    produtos: () => [produtoMock]
  };

  carrinhoServiceMock = {
    adicionar: vi.fn(),
    quantidade: vi.fn(() => 0),
    itens: vi.fn(() => []),
    total: vi.fn(() => 0)
  };

  comentariosServiceMock = {
    comentariosDoProduto: vi.fn(() => comentariosMock),
    adicionar: vi.fn()
  };

  await TestBed.configureTestingModule({
    imports: [ProdutoDetalhes],

    providers: [
      provideRouter([]),

      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            paramMap: {
              get: vi.fn(() => 'GTA V')
            }
          }
        }
      },

      {
        provide: ProdutosService,
        useValue: produtosServiceMock
      },

      {
        provide: CarrinhoService,
        useValue: carrinhoServiceMock
      },

      {
        provide: ComentariosService,
        useValue: comentariosServiceMock
      }
    ]
  }).compileComponents();

  fixture = TestBed.createComponent(ProdutoDetalhes);
  component = fixture.componentInstance;

  await fixture.whenStable();

  expect(component.comentarios()).toEqual(comentariosMock);
});

  it('deve retornar lista vazia de comentários quando não houver produto', async () => {
    await criarComponente('Jogo inexistente');

    expect(
      component.comentarios()
    ).toEqual([]);
  });
});