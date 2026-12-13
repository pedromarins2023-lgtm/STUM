import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  provideRouter
} from '@angular/router';
import { of } from 'rxjs';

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
    id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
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
    nomeProduto: string | null,
    comentarios: Array<{
      id: string;
      produtoId: string;
      usuario: string;
      texto: string;
      estrelas: number;
      data: string;
    }> = []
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
      listar: vi.fn(() => of(comentarios)),
      adicionar: vi.fn(() => of({
        id: 'comentario-1',
        produtoId: produtoMock.id,
        usuario: 'Ana',
        texto: 'Muito bom!',
        estrelas: 5,
        data: '2026-01-01T00:00:00.000Z'
      }))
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

  it('deve adicionar um comentário válido usando a API', async () => {
    component.novoComentario = 'Jogo muito bom!';

    component.selecionarEstrelas(4);

    await component.enviarComentario();

    expect(
      comentariosServiceMock.adicionar
    ).toHaveBeenCalledWith(
      produtoMock.id,
      'Jogo muito bom!',
      4
    );
    expect(component.comentarios()[0]).toMatchObject({
      usuario: 'Ana',
      texto: 'Muito bom!',
      estrelas: 5
    });
  });

  it('deve limpar o formulário depois de enviar comentário', async () => {
    component.novoComentario = 'Excelente jogo!';

    component.selecionarEstrelas(3);

    await component.enviarComentario();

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
      id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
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

  it('deve buscar os comentários persistidos pelo ID do produto', async () => {
  const comentariosMock = [
    {
      id: '1',
      produtoId: produtoMock.id,
      usuario: 'Pedro',
      texto: 'Muito bom!',
      estrelas: 5,
      data: '2026-09-10T15:30:00'
    }
  ];

  await criarComponente('GTA V', comentariosMock);

  expect(component.comentarios()).toEqual(comentariosMock);
  expect(comentariosServiceMock.listar).toHaveBeenCalledWith(
    produtoMock.id
  );
  expect(component.mediaAvaliacoes()).toBe(5);
  });

  it('deve retornar lista vazia de comentários quando não houver produto', async () => {
    await criarComponente('Jogo inexistente');

    expect(
      component.comentarios()
    ).toEqual([]);
  });
});