import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';

import { ListaProdutos } from './lista-produtos';
import { CarrinhoService } from '../../../core/services/carrinho.service';

describe('ListaProdutos', () => {
  let component: ListaProdutos;
  let fixture: ComponentFixture<ListaProdutos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaProdutos],
      providers: [
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListaProdutos);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  // =========================================================
  // CRIAÇÃO
  // =========================================================

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  // =========================================================
  // CARROSSEL
  // =========================================================

  it('deve iniciar na primeira imagem', () => {
    expect(component.indexImagemAtual()).toBe(0);
  });

  it('deve avançar para a próxima imagem', () => {
    component.proximaImagem();

    expect(component.indexImagemAtual()).toBe(1);
  });

  it('deve voltar para a imagem anterior', () => {
    component.indexImagemAtual.set(1);

    component.imagemAnterior();

    expect(component.indexImagemAtual()).toBe(0);
  });

  it('deve voltar para a última imagem quando estiver na primeira', () => {
    component.indexImagemAtual.set(0);

    component.imagemAnterior();

    expect(component.indexImagemAtual()).toBe(
      component.imagens.length - 1
    );
  });

  it('deve selecionar uma imagem específica', () => {
    component.irParaImagem(3);

    expect(component.indexImagemAtual()).toBe(3);
  });

  it('deve voltar para a primeira imagem depois da última', () => {
    component.indexImagemAtual.set(
      component.imagens.length - 1
    );

    component.proximaImagem();

    expect(component.indexImagemAtual()).toBe(0);
  });

  // =========================================================
  // PRODUTOS / CATÁLOGO
  // =========================================================

  it('deve possuir produtos no catálogo', () => {
    expect(component.catalogo().length).toBeGreaterThan(0);
  });

  it('deve calcular a quantidade total de produtos', () => {
    expect(component.totalProdutos()).toBe(
      component.catalogo().length
    );
  });

  it('deve calcular o valor total dos produtos', () => {
    expect(component.valorTotal()).toBeGreaterThanOrEqual(0);
  });

  it('deve possuir opções de plataforma', () => {
    expect(component.opcoesPlataforma().length).toBeGreaterThan(0);
  });

  it('deve possuir opções de ativação', () => {
    expect(component.opcoesAtivacao().length).toBeGreaterThan(0);
  });

  it('deve possuir opções de gênero', () => {
    expect(component.opcoesGenero().length).toBeGreaterThan(0);
  });

  it('deve possuir opções de subgênero', () => {
    expect(component.opcoesSubgenero().length).toBeGreaterThan(0);
  });

  it('deve possuir opções de compatibilidade', () => {
    expect(component.opcoesCompatibilidade().length).toBeGreaterThan(0);
  });

  // =========================================================
  // BUSCA
  // =========================================================

  it('deve atualizar a busca', () => {
    component.atualizarBusca('Minecraft');

    expect(component.busca()).toBe('Minecraft');
    expect(component.autocompleteAberto()).toBe(true);
  });

  it('deve limpar a busca', () => {
    component.atualizarBusca('Minecraft');

    component.limparBusca();

    expect(component.busca()).toBe('');
    expect(component.autocompleteAberto()).toBe(false);
  });

  it('deve retornar sugestões quando a busca estiver vazia', () => {
    component.busca.set('');

    const sugestoes = component.sugestoesBusca();

    expect(sugestoes.length).toBeGreaterThan(0);
    expect(sugestoes.length).toBeLessThanOrEqual(6);
  });

  it('deve pesquisar produtos pelo nome', () => {
    component.atualizarBusca('Minecraft');

    const resultado = component.sugestoesBusca();

    expect(resultado.some(
      produto => produto.nome === 'Minecraft'
    )).toBe(true);
  });

  it('deve pesquisar sem diferenciar maiúsculas e minúsculas', () => {
    component.atualizarBusca('minecraft');

    const resultado = component.sugestoesBusca();

    expect(resultado.some(
      produto => produto.nome === 'Minecraft'
    )).toBe(true);
  });

  it('deve selecionar uma sugestão', () => {
    const produto = component.catalogo()[0];

    component.selecionarSugestao(produto);

    expect(component.busca()).toBe(produto.nome);
    expect(component.produtoDestaque()).toBe(produto);
    expect(component.autocompleteAberto()).toBe(false);
  });

  // =========================================================
  // FILTROS
  // =========================================================

  it('deve selecionar uma plataforma', () => {
    component.toggleFiltroLista(
      'Steam',
      'plataforma'
    );

    expect(
      component.plataformasSelecionadas()
    ).toContain('Steam');
  });

  it('deve remover uma plataforma selecionada', () => {
    component.toggleFiltroLista(
      'Steam',
      'plataforma'
    );

    component.toggleFiltroLista(
      'Steam',
      'plataforma'
    );

    expect(
      component.plataformasSelecionadas()
    ).not.toContain('Steam');
  });

  it('deve selecionar ativação', () => {
    component.toggleFiltroLista(
      'Chave',
      'ativacao'
    );

    expect(
      component.ativacoesSelecionadas()
    ).toContain('Chave');
  });

  it('deve selecionar gênero', () => {
    component.toggleFiltroLista(
      'Acao',
      'genero'
    );

    expect(
      component.generosSelecionados()
    ).toContain('Acao');
  });

  it('deve selecionar subgênero', () => {
    component.toggleFiltroLista(
      'Mundo Aberto',
      'subgenero'
    );

    expect(
      component.subgenerosSelecionados()
    ).toContain('Mundo Aberto');
  });

  it('deve selecionar compatibilidade', () => {
    component.toggleFiltroLista(
      'Windows 10+',
      'compatibilidade'
    );

    expect(
      component.compatibilidadesSelecionadas()
    ).toContain('Windows 10+');
  });

  it('deve ativar somente ofertas', () => {
    expect(component.apenasOfertas()).toBe(false);

    component.toggleSomenteOfertas();

    expect(component.apenasOfertas()).toBe(true);
  });

  it('deve desativar somente ofertas', () => {
    component.apenasOfertas.set(true);

    component.toggleSomenteOfertas();

    expect(component.apenasOfertas()).toBe(false);
  });

  it('deve atualizar faixa de preço', () => {
    component.atualizarFaixaPreco('ate100');

    expect(component.faixaPreco()).toBe('ate100');
  });

  it('deve usar all quando a faixa estiver vazia', () => {
    component.atualizarFaixaPreco('');

    expect(component.faixaPreco()).toBe('all');
  });

  it('deve limpar todos os filtros', () => {
    component.toggleFiltroLista(
      'Steam',
      'plataforma'
    );

    component.toggleFiltroLista(
      'Acao',
      'genero'
    );

    component.toggleSomenteOfertas();

    component.atualizarFaixaPreco('ate100');

    component.limparFiltros();

    expect(
      component.plataformasSelecionadas()
    ).toEqual([]);

    expect(
      component.ativacoesSelecionadas()
    ).toEqual([]);

    expect(
      component.generosSelecionados()
    ).toEqual([]);

    expect(
      component.subgenerosSelecionados()
    ).toEqual([]);

    expect(
      component.compatibilidadesSelecionadas()
    ).toEqual([]);

    expect(component.faixaPreco()).toBe('all');
    expect(component.apenasOfertas()).toBe(false);
  });

  it('deve verificar se um item está selecionado', () => {
    expect(
      component.estaSelecionado(
        'Steam',
        ['Steam', 'Xbox']
      )
    ).toBe(true);

    expect(
      component.estaSelecionado(
        'PlayStation',
        ['Steam', 'Xbox']
      )
    ).toBe(false);
  });

  // =========================================================
  // FILTRO DE PRODUTOS
  // =========================================================

  it('deve retornar o catálogo filtrado sem filtros', () => {
    const resultado = component.catalogoFiltrado();

    expect(resultado.length).toBe(
      component.catalogo().length
    );
  });

  it('deve filtrar pela busca', () => {
    component.busca.set('Minecraft');

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.nome
          .toLowerCase()
          .includes('minecraft')
    )).toBe(true);
  });

  it('deve filtrar por plataforma', () => {
    component.toggleFiltroLista(
      'Steam',
      'plataforma'
    );

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.plataforma.includes('Steam')
    )).toBe(true);
  });

  it('deve filtrar por ativação', () => {
    component.toggleFiltroLista(
      'Chave',
      'ativacao'
    );

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.ativacao === 'Chave'
    )).toBe(true);
  });

  it('deve filtrar por gênero', () => {
    component.toggleFiltroLista(
      'RPG',
      'genero'
    );

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.genero === 'RPG'
    )).toBe(true);
  });

  it('deve filtrar por subgênero', () => {
    component.toggleFiltroLista(
      'Western',
      'subgenero'
    );

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.subgenero === 'Western'
    )).toBe(true);
  });

  it('deve filtrar por compatibilidade', () => {
    component.toggleFiltroLista(
      'Windows 10+',
      'compatibilidade'
    );

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.compatibilidade.includes(
          'Windows 10+'
        )
    )).toBe(true);
  });

  it('deve filtrar pela faixa até 100', () => {
    component.atualizarFaixaPreco('ate100');

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto => produto.preco <= 100
    )).toBe(true);
  });

  it('deve filtrar pela faixa de 100 a 250', () => {
    component.atualizarFaixaPreco('100a250');

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.preco > 100 &&
        produto.preco <= 250
    )).toBe(true);
  });

  it('deve filtrar pela faixa de 250 a 500', () => {
    component.atualizarFaixaPreco('250a500');

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        produto.preco > 250 &&
        produto.preco <= 500
    )).toBe(true);
  });

  it('deve filtrar pela faixa acima de 500', () => {
    component.atualizarFaixaPreco('acima500');

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto => produto.preco > 500
    )).toBe(true);
  });

  it('deve filtrar somente produtos em oferta', () => {
    component.apenasOfertas.set(true);

    const resultado = component.catalogoFiltrado();

    expect(resultado.every(
      produto =>
        component.percentualDesconto(produto) > 0
    )).toBe(true);
  });

  // =========================================================
  // WISHLIST
  // =========================================================

  it('deve adicionar produto à wishlist', () => {
    component.alternarWishlist('Minecraft');

    expect(
      component.estaNaWishlist('Minecraft')
    ).toBe(true);
  });

  it('deve remover produto da wishlist', () => {
    component.alternarWishlist('Minecraft');

    component.alternarWishlist('Minecraft');

    expect(
      component.estaNaWishlist('Minecraft')
    ).toBe(false);
  });

  it('deve retornar false quando produto não está na wishlist', () => {
    expect(
      component.estaNaWishlist('Minecraft')
    ).toBe(false);
  });

  // =========================================================
  // DESTAQUE
  // =========================================================

  it('deve definir produto em destaque', () => {
    const produto = component.catalogo()[1];

    component.definirDestaque(produto);

    expect(
      component.produtoDestaque()
    ).toBe(produto);
  });

  // =========================================================
  // DESCONTO / PREÇO
  // =========================================================

  it('deve calcular desconto de produto', () => {
    const produto = component.catalogo()
      .find(p => p.nome === 'GTA V');

    expect(produto).toBeTruthy();

    if (produto) {
      const desconto =
        component.percentualDesconto(produto);

      expect(desconto).toBeGreaterThan(0);
    }
  });

  it('deve retornar zero quando preço original for zero', () => {
    const produto = {
      ...component.catalogo()[0],
      precoOriginal: 0
    };

    expect(
      component.percentualDesconto(produto)
    ).toBe(0);
  });

  it('deve retornar zero quando preço for igual ao original', () => {
    const produto = {
      ...component.catalogo()[0],
      precoOriginal: 100,
      preco: 100
    };

    expect(
      component.percentualDesconto(produto)
    ).toBe(0);
  });

  it('deve retornar zero quando preço for maior que o original', () => {
    const produto = {
      ...component.catalogo()[0],
      precoOriginal: 100,
      preco: 150
    };

    expect(
      component.percentualDesconto(produto)
    ).toBe(0);
  });

  it('deve formatar preço com duas casas decimais', () => {
    expect(
      component.formatarPreco(99.9)
    ).toBe('99.90');
  });

  it('deve retornar a imagem do produto', () => {
    const produto = component.catalogo()[0];

    expect(
      component.imagemDoCatalogo(produto)
    ).toBe(produto.imagem);
  });

  // =========================================================
  // SEÇÕES
  // =========================================================

  it('deve retornar produtos mais desejados', () => {
    expect(
      Array.isArray(component.maisDesejados())
    ).toBe(true);
  });

  it('deve retornar lançamentos e pré-vendas', () => {
    expect(
      Array.isArray(component.lancamentosPreVendas())
    ).toBe(true);
  });

  it('deve retornar produtos com desconto', () => {
    expect(
      Array.isArray(component.descontosSalao())
    ).toBe(true);
  });

  it('deve retornar topups e gift cards', () => {
    expect(
      Array.isArray(component.topUpGiftCards())
    ).toBe(true);
  });

  it('deve retornar produtos sem seção', () => {
    expect(
      Array.isArray(component.produtosSemSecao())
    ).toBe(true);
  });

  // =========================================================
  // CARRINHO
  // =========================================================

  it('deve adicionar produto ao carrinho', () => {
    const produto = component.catalogo()[0];

    const quantidadeAntes =
      component.quantidadeCarrinho();

    component.adicionarAoCarrinho(produto);

    expect(
      component.quantidadeCarrinho()
    ).toBeGreaterThan(quantidadeAntes);

    expect(
      TestBed.inject(CarrinhoService).itens()[0].id
    ).toBe(produto.id);
  });

  it('deve limpar o carrinho', () => {
    const produto = component.catalogo()[0];

    component.adicionarAoCarrinho(produto);
    component.limparCarrinho();

    expect(
      component.quantidadeCarrinho()
    ).toBe(0);
  });

  it('deve navegar para o carrinho', async () => {
    const router = TestBed.inject(Router);

    const spy = vi.spyOn(
      router,
      'navigateByUrl'
    );

    component.irParaCarrinho();

    expect(spy).toHaveBeenCalledWith(
      '/carrinho'
    );
  });

  // =========================================================
  // PREVIEW
  // =========================================================

  it('deve iniciar preview do produto', () => {
    const produto = component.catalogo()[0];

    component.iniciarPreviewVideo(produto);

    expect(
      component.produtoEmPreview()
    ).toBe(produto.nome);

    expect(
      component.indicePreview()
    ).toBe(0);

    expect(
      component.animacaoPreview()
    ).toBe(true);
  });

  it('deve encerrar preview do produto', () => {
    const produto = component.catalogo()[0];

    component.iniciarPreviewVideo(produto);
    component.encerrarPreviewVideo();

    expect(
      component.produtoEmPreview()
    ).toBe(null);
  });

  it('deve retornar a imagem principal quando não existem imagens adicionais', () => {
    const produto = {
      ...component.catalogo()[0],
      imagens: undefined
    };

    expect(
      component.imagemPreview(produto)
    ).toBe(produto.imagem);
  });

  it('deve retornar imagem adicional do preview', () => {
    const produto = {
      ...component.catalogo()[0],
      imagens: [
        'imagem-1.jpg',
        'imagem-2.jpg'
      ]
    };

    component.indicePreview.set(1);

    expect(
      component.imagemPreview(produto)
    ).toBe('imagem-2.jpg');
  });
});