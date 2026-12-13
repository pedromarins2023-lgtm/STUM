import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  Router,
  RouterLink
} from '@angular/router';

import { MatButtonModule } from '@angular/material/button';

import {
  Produto,
  ProdutosService
} from '../../../core/services/produtos.service';

import { CarrinhoService } from '../../../core/services/carrinho.service';

import { Footer } from '../../../shared/footer/footer';

import { Header } from '../../../shared/layout/header/header';


// =========================================================
// TIPOS
// =========================================================

type FaixaPreco =
  | 'all'
  | 'ate100'
  | '100a250'
  | '250a500'
  | 'acima500';


// =========================================================
// INTERFACE DO CATÁLOGO
// =========================================================

interface ProdutoCatalogo extends Produto {
  plataforma: string[];

  ativacao:
    | 'Chave'
    | 'Gift Card';

  genero: string;

  subgenero: string;

  compatibilidade: string[];

  regiao:
    | 'LATAM'
    | 'GLOBAL';

  precoOriginal: number;

  cashback: boolean;

  secao: Array<
    | 'mais-desejados'
    | 'lancamentos'
    | 'descontos'
    | 'topup-giftcards'
  >;

  trailerUrl: string;

  tipo:
    | 'jogo'
    | 'topup'
    | 'giftcard';
}


// =========================================================
// METADADOS DOS PRODUTOS
// =========================================================

const METADADOS_PRODUTO: Record<
  string,
  Omit<
    ProdutoCatalogo,
    'id' | 'nome' | 'preco' | 'imagem' | 'descricao'
  >
> = {

  'GTA V': {
    plataforma: ['Steam', 'Xbox'],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Mundo Aberto',
    compatibilidade: [
      'Windows 10+',
      'Xbox Series'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 199.90,
    cashback: true,
    secao: [
      'mais-desejados',
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=QkkoHAzjnUs',
    tipo: 'jogo'
  },

  Minecraft: {
    plataforma: [
      'Steam',
      'Xbox',
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'Aventura',
    subgenero: 'Sandbox',
    compatibilidade: [
      'Windows 10+',
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 129.90,
    cashback: false,
    secao: [
      'mais-desejados',
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=MmB9b5njVbA',
    tipo: 'jogo'
  },

  'EA Sports FC 26': {
    plataforma: [
      'Xbox',
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'Esporte',
    subgenero: 'Futebol',
    compatibilidade: [
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'LATAM',
    precoOriginal: 349.90,
    cashback: true,
    secao: [
      'mais-desejados'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=9B7NfGfG5xM',
    tipo: 'jogo'
  },

  'Cyberpunk 2077': {
    plataforma: [
      'Steam',
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'RPG',
    subgenero: 'Ficcao Cientifica',
    compatibilidade: [
      'Windows 10+',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 249.90,
    cashback: true,
    secao: [
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=8X2kIfS6fb8',
    tipo: 'jogo'
  },

  'Red Dead Redemption 2': {
    plataforma: [
      'Steam',
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Western',
    compatibilidade: [
      'Windows 10+',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 359.90,
    cashback: false,
    secao: [
      'mais-desejados',
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=eaW0tYpxyp0',
    tipo: 'jogo'
  },

  'Spider-Man: Miles Morales': {
    plataforma: [
      'PlayStation',
      'Steam'
    ],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Heroi',
    compatibilidade: [
      'Windows 10+',
      'PlayStation 5'
    ],
    regiao: 'LATAM',
    precoOriginal: 239.90,
    cashback: true,
    secao: [
      'mais-desejados',
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=T03PxxuCfDA',
    tipo: 'jogo'
  },

  'Call of Duty: Modern Warfare II': {
    plataforma: [
      'Xbox',
      'PlayStation',
      'Steam'
    ],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'FPS',
    compatibilidade: [
      'Windows 10+',
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 339.90,
    cashback: false,
    secao: [
      'mais-desejados',
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=r72GP1PIZa0',
    tipo: 'jogo'
  },

  'God of War Ragnarök': {
    plataforma: [
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Mitologia',
    compatibilidade: [
      'PlayStation 5'
    ],
    regiao: 'LATAM',
    precoOriginal: 499.90,
    cashback: true,
    secao: [
      'lancamentos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=EE-4GvjKcfs',
    tipo: 'jogo'
  },

  'Persona 5 Royal': {
    plataforma: [
      'Steam',
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'RPG',
    subgenero: 'Turno',
    compatibilidade: [
      'Windows 10+',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 199.90,
    cashback: false,
    secao: [
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=QnDzJ9KzuV4',
    tipo: 'jogo'
  },

  'Hades II': {
    plataforma: ['Steam'],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Roguelike',
    compatibilidade: [
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 99.90,
    cashback: true,
    secao: ['mais-desejados', 'lancamentos'],
    trailerUrl:
      'https://www.youtube.com/',
    tipo: 'jogo'
  },

  'The Last of Us Part II': {
    plataforma: [
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Sobrevivencia',
    compatibilidade: [
      'PlayStation 5'
    ],
    regiao: 'LATAM',
    precoOriginal: 229.90,
    cashback: true,
    secao: [
      'descontos',
      'mais-desejados'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=II5UsqP2JAk',
    tipo: 'jogo'
  },

  'Red Dead Redemption': {
    plataforma: [
      'PlayStation',
      'Xbox'
    ],
    ativacao: 'Chave',
    genero: 'Acao',
    subgenero: 'Western',
    compatibilidade: [
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 329.90,
    cashback: false,
    secao: [
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=-o7rES_3ymA',
    tipo: 'jogo'
  },

  'Stardew Valley': {
    plataforma: ['Steam'],
    ativacao: 'Chave',
    genero: 'Aventura',
    subgenero: 'Simulacao',
    compatibilidade: [
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 0,
    cashback: false,
    secao: ['mais-desejados', 'descontos'],
    trailerUrl:
      'https://www.youtube.com/',
    tipo: 'jogo'
  },

  'Horizon Forbidden West': {
    plataforma: [
      'PlayStation'
    ],
    ativacao: 'Chave',
    genero: 'RPG',
    subgenero: 'Mundo Aberto',
    compatibilidade: [
      'PlayStation 5'
    ],
    regiao: 'LATAM',
    precoOriginal: 339.90,
    cashback: true,
    secao: [
      'descontos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=Lq594XmpPBg',
    tipo: 'jogo'
  },

  Pragmata: {
    plataforma: [
      'PlayStation',
      'Xbox'
    ],
    ativacao: 'Chave',
    genero: 'Aventura',
    subgenero: 'Ficcao Cientifica',
    compatibilidade: [
      'Xbox Series',
      'PlayStation 5'
    ],
    regiao: 'GLOBAL',
    precoOriginal: 449.90,
    cashback: false,
    secao: [
      'lancamentos'
    ],
    trailerUrl:
      'https://www.youtube.com/watch?v=xoxCboik0Is',
    tipo: 'jogo'
  }
};


  

  



// =========================================================
// METADADOS PADRÃO
// =========================================================

const METADADOS_PADRAO: Omit<
  ProdutoCatalogo,
  'id' | 'nome' | 'preco' | 'imagem' | 'descricao'
> = {

  plataforma: [
    'Steam'
  ],

  ativacao: 'Chave',

  genero: 'Acao',

  subgenero: 'Aventura',

  compatibilidade: [
    'Windows 10+'
  ],

  regiao: 'GLOBAL',

  precoOriginal: 0,

  cashback: false,

  secao: [
    'mais-desejados'
  ],

  trailerUrl:
    'https://www.youtube.com/',

  tipo: 'jogo'
};


// =========================================================
// COMPONENTE
// =========================================================

@Component({
  selector: 'app-lista-produtos',

  standalone: true,

  imports: [
    CommonModule,
    MatButtonModule,
    RouterLink,
    Header,
    Footer
  ],

  templateUrl: './lista-produtos.html',

  styleUrls: [
    './lista-produtos.css'
  ]
})
export class ListaProdutos {

  // =======================================================
  // SERVIÇOS
  // =======================================================

  private produtosService =
    inject(ProdutosService);

  private router =
    inject(Router);

  private destroyRef =
    inject(DestroyRef);

  carrinhoService =
    inject(CarrinhoService);


  // =======================================================
  // CACHE DOS TRAILERS
  // =======================================================

  // =======================================================
  // CARROSSEL DE IMAGENS
  // =======================================================

  imagens: string[] = [
    'https://i.pinimg.com/1200x/12/9b/94/129b942a8cf492f396d74f71a758ab81.jpg',

    'https://i.pinimg.com/1200x/87/c7/ab/87c7ab67d91ade5a2b2b54f834ecac3b.jpg',

    'https://i.pinimg.com/1200x/80/58/0e/80580e548cc34ed4fd43f4c321280c03.jpg',

    'https://i.pinimg.com/1200x/02/53/1f/02531f00e94b128921a973d8a4af0572.jpg',

    'https://i.pinimg.com/1200x/7f/6d/48/7f6d48a99cc9352ec7f41f0a970777ee.jpg',

    'https://i.pinimg.com/1200x/28/9f/65/289f653846a514ebda29903240340e79.jpg',

  ];

  indexImagemAtual =
    signal<number>(0);


  // =======================================================
  // PRODUTOS
  // =======================================================

  produtos =
    this.produtosService.produtos;

  carregandoSteam =
    this.produtosService.carregandoSteam;

  erroSteam =
    this.produtosService.erroSteam;


  // =======================================================
  // BUSCA
  // =======================================================

  busca =
    signal('');

  autocompleteAberto =
    signal(false);


  // =======================================================
  // FILTROS
  // =======================================================

  plataformasSelecionadas =
    signal<string[]>([]);

  ativacoesSelecionadas =
    signal<
      Array<'Chave' | 'Gift Card'>
    >([]);

  generosSelecionados =
    signal<string[]>([]);

  subgenerosSelecionados =
    signal<string[]>([]);

  compatibilidadesSelecionadas =
    signal<string[]>([]);

  faixaPreco =
    signal<FaixaPreco>('all');

  apenasOfertas =
    signal(false);


  // =======================================================
  // WISHLIST
  // =======================================================

  wishlist =
    signal<string[]>([]);


  // =======================================================
  // DESTAQUE
  // =======================================================

  produtoDestaque =
    signal<ProdutoCatalogo | null>(null);


  // =======================================================
  // CARRINHO
  // =======================================================

  carrinho =
    this.carrinhoService.itens;

  quantidadeCarrinho =
    this.carrinhoService.quantidade;

  totalCarrinho =
    this.carrinhoService.total;


  // =======================================================
  // PREVIEW
  // =======================================================

  produtoEmPreview =
    signal<string | null>(null);

  indicePreview =
    signal(0);

  animacaoPreview =
    signal(true);


  // =======================================================
  // CATÁLOGO
  // =======================================================

  catalogo =
    computed<ProdutoCatalogo[]>(() => {

      const jogosBase =
        this.produtos().map((produto) => {

          const metadados =
            METADADOS_PRODUTO[produto.nome]
            ?? METADADOS_PADRAO;

          const precoOriginal =
            metadados.precoOriginal > 0
              ? metadados.precoOriginal
              : produto.preco;

          return {
            ...produto,
            ...metadados,

            trailerUrl:
              produto.trailerUrl,

            precoOriginal
          };
        });

      return [
        ...jogosBase,
        
      ];
    });


  // =======================================================
  // COMPUTEDS
  // =======================================================

  totalProdutos =
    computed(() => {
      return this.catalogo().length;
    });


  valorTotal =
    computed(() => {

      return this.catalogo().reduce(
        (total, item) =>
          total + item.preco,
        0
      );

    });


  opcoesPlataforma =
    computed(() => {

      return [
        ...new Set(
          this.catalogo()
            .flatMap(
              (produto) =>
                produto.plataforma
            )
        )
      ].sort();

    });


  opcoesAtivacao =
    computed(() => {

      return [
        ...new Set(
          this.catalogo()
            .map(
              (produto) =>
                produto.ativacao
            )
        )
      ];

    });


  opcoesGenero =
    computed(() => {

      return [
        ...new Set(
          this.catalogo()
            .map(
              (produto) =>
                produto.genero
            )
        )
      ].sort();

    });


  opcoesSubgenero =
    computed(() => {

      return [
        ...new Set(
          this.catalogo()
            .map(
              (produto) =>
                produto.subgenero
            )
        )
      ].sort();

    });


  opcoesCompatibilidade =
    computed(() => {

      return [
        ...new Set(
          this.catalogo()
            .flatMap(
              (produto) =>
                produto.compatibilidade
            )
        )
      ].sort();

    });


  sugestoesBusca =
    computed(() => {

      const termo =
        this.busca()
          .trim()
          .toLowerCase();

      if (!termo) {

        return this.catalogo()
          .slice(0, 6);

      }

      return this.catalogo()
        .filter((produto) =>
          produto.nome
            .toLowerCase()
            .includes(termo)
        )
        .slice(0, 8);

    });


  catalogoFiltrado =
    computed(() => {

      const termo =
        this.busca()
          .trim()
          .toLowerCase();

      const plataformas =
        this.plataformasSelecionadas();

      const ativacoes =
        this.ativacoesSelecionadas();

      const generos =
        this.generosSelecionados();

      const subgeneros =
        this.subgenerosSelecionados();

      const compatibilidades =
        this.compatibilidadesSelecionadas();

      const faixaPreco =
        this.faixaPreco();

      const somenteOfertas =
        this.apenasOfertas();


      return this.catalogo()
        .filter((produto) => {

          if (
            termo &&
            !produto.nome
              .toLowerCase()
              .includes(termo)
          ) {
            return false;
          }


          if (
            plataformas.length > 0 &&
            !produto.plataforma.some(
              (item) =>
                plataformas.includes(item)
            )
          ) {
            return false;
          }


          if (
            ativacoes.length > 0 &&
            !ativacoes.includes(
              produto.ativacao
            )
          ) {
            return false;
          }


          if (
            generos.length > 0 &&
            !generos.includes(
              produto.genero
            )
          ) {
            return false;
          }


          if (
            subgeneros.length > 0 &&
            !subgeneros.includes(
              produto.subgenero
            )
          ) {
            return false;
          }


          if (
            compatibilidades.length > 0 &&
            !produto.compatibilidade.some(
              (item) =>
                compatibilidades.includes(item)
            )
          ) {
            return false;
          }


          if (
            !this.estaNaFaixaDePreco(
              produto.preco,
              faixaPreco
            )
          ) {
            return false;
          }


          if (
            somenteOfertas &&
            this.percentualDesconto(produto) <= 0
          ) {
            return false;
          }


          return true;
        });

    });


  // =======================================================
  // SEÇÕES
  // =======================================================

  maisDesejados =
    computed(() => {

      return this.catalogoFiltrado()
        .filter(
          (produto) =>
            produto.secao.includes(
              'mais-desejados'
            ) &&
            produto.tipo === 'jogo'
        );

    });


  lancamentosPreVendas =
    computed(() => {

      return this.catalogoFiltrado()
        .filter(
          (produto) =>
            produto.secao.includes(
              'lancamentos'
            ) &&
            produto.tipo === 'jogo'
        );

    });


  descontosSalao =
    computed(() => {

      return this.catalogoFiltrado()
        .filter(
          (produto) =>
            produto.secao.includes(
              'descontos'
            )
        );

    });


  topUpGiftCards =
    computed(() => {

      return this.catalogoFiltrado()
        .filter(
          (produto) =>
            produto.secao.includes(
              'topup-giftcards'
            )
        );

    });


  produtosSemSecao =
    computed(() => {

      const separados =
        new Set<string>([

          ...this.maisDesejados()
            .map(
              (produto) =>
                produto.nome
            ),

          ...this.lancamentosPreVendas()
            .map(
              (produto) =>
                produto.nome
            ),

          ...this.descontosSalao()
            .map(
              (produto) =>
                produto.nome
            ),

          ...this.topUpGiftCards()
            .map(
              (produto) =>
                produto.nome
            )

        ]);


      return this.catalogoFiltrado()
        .filter(
          (produto) =>
            !separados.has(
              produto.nome
            )
        );

    });


  // =======================================================
  // CONSTRUCTOR
  // =======================================================

  constructor() {

    const timer = setInterval(() => {
      if (this.produtoEmPreview()) {
        this.animacaoPreview.set(false);
        this.indicePreview.update((indice) => indice + 1);
        setTimeout(() => this.animacaoPreview.set(true));
      }
    }, 3500);

    this.destroyRef.onDestroy(() => clearInterval(timer));
    effect(() => {

      if (
        typeof document !== 'undefined'
      ) {

        document.title =
          `(${this.totalProdutos()}) STUM Store`;

      }

    });


    effect(() => {

      if (
        !this.produtoDestaque() &&
        this.catalogo().length > 0
      ) {

        this.produtoDestaque.set(
          this.catalogo()[0]
        );

      }

    });

  }


  // =======================================================
  // CARROSSEL DE IMAGENS
  // =======================================================

  proximaImagem() {

    this.indexImagemAtual.update(
      (index) =>
        (index + 1) % this.imagens.length
    );

  }


  imagemAnterior() {

    this.indexImagemAtual.update(
      (index) =>
        (index - 1 + this.imagens.length) % this.imagens.length
    );

  }


  irParaImagem(
    index: number
  ) {

    this.indexImagemAtual.set(
      index
    );

  }


  // =======================================================
  // CARRINHO
  // =======================================================

  adicionarAoCarrinho(
  produto: ProdutoCatalogo
) {

  this.carrinhoService.adicionar({
    id: produto.id,
    nome: produto.nome,
    preco: produto.preco,
    imagem: produto.imagem
  });

}

  limparCarrinho() {

    this.carrinhoService.limpar();

  }


  irParaCarrinho() {

    this.router.navigateByUrl(
      '/carrinho'
    );

  }


  // =======================================================
  // BUSCA
  // =======================================================

  atualizarBusca(
    valor: string
  ) {

    this.busca.set(valor);

    this.autocompleteAberto.set(
      true
    );

  }


  selecionarSugestao(
    produto: ProdutoCatalogo
  ) {

    this.busca.set(
      produto.nome
    );

    this.produtoDestaque.set(
      produto
    );

    this.autocompleteAberto.set(
      false
    );

  }


  limparBusca() {

    this.busca.set('');

    this.autocompleteAberto.set(
      false
    );

  }


  // =======================================================
  // FILTROS
  // =======================================================

  toggleFiltroLista(
    valor: string,
    filtro:
      | 'plataforma'
      | 'ativacao'
      | 'genero'
      | 'subgenero'
      | 'compatibilidade'
  ) {

    if (
      filtro === 'plataforma'
    ) {

      this.plataformasSelecionadas.update(
        (lista) =>
          this.toggleNaLista(
            lista,
            valor
          )
      );

      return;
    }


    if (
      filtro === 'ativacao'
    ) {

      this.ativacoesSelecionadas.update(
        (lista) =>
          this.toggleNaLista(
            lista,
            valor as 'Chave' | 'Gift Card'
          )
      );

      return;
    }


    if (
      filtro === 'genero'
    ) {

      this.generosSelecionados.update(
        (lista) =>
          this.toggleNaLista(
            lista,
            valor
          )
      );

      return;
    }


    if (
      filtro === 'subgenero'
    ) {

      this.subgenerosSelecionados.update(
        (lista) =>
          this.toggleNaLista(
            lista,
            valor
          )
      );

      return;
    }


    this.compatibilidadesSelecionadas.update(
      (lista) =>
        this.toggleNaLista(
          lista,
          valor
        )
    );

  }


  toggleSomenteOfertas() {

    this.apenasOfertas.update(
      (valor) =>
        !valor
    );

  }


  atualizarFaixaPreco(
    valor: string
  ) {

    this.faixaPreco.set(
      (valor || 'all') as FaixaPreco
    );

  }


  limparFiltros() {

    this.plataformasSelecionadas.set([]);

    this.ativacoesSelecionadas.set([]);

    this.generosSelecionados.set([]);

    this.subgenerosSelecionados.set([]);

    this.compatibilidadesSelecionadas.set([]);

    this.faixaPreco.set('all');

    this.apenasOfertas.set(false);

  }


  estaSelecionado(
    valor: string,
    lista: readonly string[]
  ) {

    return lista.includes(
      valor
    );

  }


  // =======================================================
  // WISHLIST
  // =======================================================

  alternarWishlist(
    nomeProduto: string
  ) {

    this.wishlist.update(
      (lista) =>
        this.toggleNaLista(
          lista,
          nomeProduto
        )
    );

  }


  estaNaWishlist(
    nomeProduto: string
  ) {

    return this.wishlist()
      .includes(nomeProduto);

  }


  // =======================================================
  // DESTAQUE
  // =======================================================

  definirDestaque(
    produto: ProdutoCatalogo
  ) {

    this.produtoDestaque.set(
      produto
    );

  }


  percentualDesconto(
    produto: ProdutoCatalogo
  ) {

    if (
      produto.precoOriginal <= 0 ||
      produto.preco >= produto.precoOriginal
    ) {

      return 0;

    }


    return Math.round(
      (
        (
          produto.precoOriginal -
          produto.preco
        ) /
        produto.precoOriginal
      ) * 100
    );

  }


  formatarPreco(
    valor: number
  ) {

    return valor.toFixed(2);

  }

  imagemDoCatalogo(produto: Produto): string {
    return produto.imagem;
  }


  // =======================================================
  // LISTAS
  // =======================================================

  private toggleNaLista<T extends string>(
    lista: readonly T[],
    valor: T
  ): T[] {

    return lista.includes(valor)

      ? lista.filter(
          (item) =>
            item !== valor
        )

      : [
          ...lista,
          valor
        ];

  }


  // =======================================================
  // PREVIEW DO VÍDEO
  // =======================================================

  iniciarPreviewVideo(
    produto: ProdutoCatalogo
  ) {

    this.indicePreview.set(0);
    this.animacaoPreview.set(true);

    this.produtoEmPreview.set(
      produto.nome
    );

  }


  encerrarPreviewVideo() {

    this.produtoEmPreview.set(
      null
    );

  }

  imagemPreview(produto: Produto): string {
    const imagens = produto.imagens;

    if (!imagens?.length) {
      return produto.imagem;
    }

    return imagens[
      this.indicePreview() % imagens.length
    ];
  }


  private estaNaFaixaDePreco(
    preco: number,
    faixa: FaixaPreco
  ): boolean {

    if (
      faixa === 'ate100'
    ) {

      return preco <= 100;

    }


    if (
      faixa === '100a250'
    ) {

      return (
        preco > 100 &&
        preco <= 250
      );

    }


    if (
      faixa === '250a500'
    ) {

      return (
        preco > 250 &&
        preco <= 500
      );

    }


    if (
      faixa === 'acima500'
    ) {

      return preco > 500;

    }


    return true;

  }


  // =======================================================
  // PREVIEW DA IMAGEM
  // =======================================================

}