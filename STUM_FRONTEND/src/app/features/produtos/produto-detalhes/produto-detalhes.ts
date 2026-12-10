import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  ElementRef,
  ViewChild,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';

import {
  DomSanitizer,
  SafeResourceUrl
} from '@angular/platform-browser';

import * as dashjs from 'dashjs';

import {
  ProdutosService
} from '../../../core/services/produtos.service';

import {
  CarrinhoService
} from '../../../core/services/carrinho.service';

import {
  ComentariosService
} from '../../../core/services/comentarios.service';

import {
  EspecificacoesTecnicas
} from './especificacoes-tecnicas/especificacoes-tecnicas';

import { Footer } from '../../../shared/footer/footer';

import { Header } from '../../../shared/layout/header/header';


@Component({
  selector: 'app-produto-detalhes',

  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    RouterLink,
    EspecificacoesTecnicas,
    Header,
    Footer
  ],

  templateUrl: './produto-detalhes.html',

  styleUrls: ['./produto-detalhes.css'],

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})


export class ProdutoDetalhes {

  @ViewChild('trailerVideo')
  trailerElement?: ElementRef<HTMLVideoElement>;

  private dashPlayer: {
    initialize: (element: HTMLVideoElement, url: string, autoplay: boolean) => void;
    reset: () => void;
  } | null = null;

  private route =
    inject(ActivatedRoute);

  private produtosService =
    inject(ProdutosService);

  private carrinhoService =
    inject(CarrinhoService);

  private sanitizer =
    inject(DomSanitizer);

  private comentariosService =
    inject(ComentariosService);

  private destroyRef =
    inject(DestroyRef);


  // =========================
  // NOME DA URL
  // =========================

  nomeProduto =
    this.route.snapshot.paramMap.get('nome');


  // =========================
  // PRODUTO
  // =========================
  produto = computed(() => {

    const nomeUrl =
      this.nomeProduto;


    if (!nomeUrl) {
      return undefined;
    }


    return this
      .produtosService
      .produtos()
      .find(
        produto =>
          produto.nome === nomeUrl
      );

  });

  galeria = computed(() => {
    const jogo = this.produto();

    if (!jogo) {
      return [];
    }

    return jogo.imagens?.length
      ? jogo.imagens
      : [jogo.imagem];
  });

  midias = computed(() => {
    const trailer = this.trailerSteamUrl();
    const imagens = this.galeria().map((url) => ({
      tipo: 'imagem' as const,
      url
    }));

    return trailer
      ? [{ tipo: 'trailer' as const, url: trailer }, ...imagens]
      : imagens;
  });

  indiceMidia = signal(0);

  animacaoMidia = signal(true);

  midiaAtual = computed(() => {
    const midias = this.midias();

    return midias.length > 0
      ? midias[this.indiceMidia() % midias.length]
      : undefined;
  });

  tags = computed(() => {
    return this.produto()?.tags?.slice(0, 5) ?? ['Jogo'];
  });

  constructor() {
    const timer = setInterval(() => {
      if (
        this.midias().length > 1 &&
        this.midiaAtual()?.tipo !== 'trailer'
      ) {
        this.reproduzirAnimacaoMidia();
        this.indiceMidia.update((indice) => indice + 1);
      }
    }, 4500);

    this.destroyRef.onDestroy(() => clearInterval(timer));

    this.destroyRef.onDestroy(() => this.dashPlayer?.reset());

    effect(() => {
      const url = this.trailerSteamUrl();
      const midia = this.midiaAtual();

      if (url && midia?.tipo === 'trailer') {
        setTimeout(() => this.iniciarTrailerSteam(url));
      } else {
        this.dashPlayer?.reset();
      }
    });
  }


  // =========================
  // TRAILER
  // =========================

  selecionarMidia(indice: number): void {
    this.pararTrailer();
    this.reproduzirAnimacaoMidia();
    this.indiceMidia.set(indice);
  }

  proximaMidia(): void {
    this.pararTrailer();
    this.reproduzirAnimacaoMidia();
    this.indiceMidia.update((indice) =>
      (indice + 1) % Math.max(this.midias().length, 1)
    );
  }

  midiaAnterior(): void {
    this.pararTrailer();
    this.reproduzirAnimacaoMidia();
    this.indiceMidia.update((indice) =>
      (indice - 1 + Math.max(this.midias().length, 1)) % Math.max(this.midias().length, 1)
    );
  }

  private pararTrailer(): void {
    this.dashPlayer?.reset();
    this.dashPlayer = null;
  }

  private reproduzirAnimacaoMidia(): void {
    this.animacaoMidia.set(false);
    setTimeout(() => this.animacaoMidia.set(true));
  }

  trailerSeguro = computed(
    (): SafeResourceUrl | null => {

      const jogo =
        this.produto();


      if (!jogo) {
        return null;
      }


      return this
        .sanitizer
        .bypassSecurityTrustResourceUrl(
          jogo.trailerUrl
        );

    }
  );

  trailerVideoSeguro = computed(
    (): SafeResourceUrl | null => {
      const jogo = this.produto();

      if (!jogo || !/\.(mp4|webm|mpd)(\?|$)/i.test(jogo.trailerUrl)) {
        return null;
      }

      return this.sanitizer.bypassSecurityTrustResourceUrl(
        jogo.trailerUrl
      );
    }
  );

  trailerSteamUrl = computed(() => {
    const jogo = this.produto();

    return jogo && /\.mpd(\?|$)/i.test(jogo.trailerUrl)
      ? jogo.trailerUrl
      : null;
  });

  private iniciarTrailerSteam(url: string): void {
    const elemento = this.trailerElement?.nativeElement;

    if (!elemento) {
      return;
    }

    this.dashPlayer?.reset();
    const player = dashjs.MediaPlayer().create();
    player.initialize(elemento, url, false);
    this.dashPlayer = player;
  }


  // =========================
  // COMENTÁRIOS
  // =========================

  novoComentario = '';

  estrelasSelecionadas =
    signal(5);


  mensagemErro =
    signal('');


  comentarios = computed(() => {

    const jogo =
      this.produto();


    if (!jogo) {
      return [];
    }


    return this
      .comentariosService
      .comentariosDoProduto(
        jogo.nome
      );

  });


  selecionarEstrelas(
    quantidade: number
  ): void {

    this.estrelasSelecionadas.set(
      quantidade
    );

  }


  enviarComentario(): void {

    const jogo =
      this.produto();


    const texto =
      this.novoComentario.trim();


    if (!jogo) {
      return;
    }


    if (!texto) {

      this.mensagemErro.set(
        'Escreva um comentário antes de enviar.'
      );

      return;

    }


    /*
      Por enquanto, vamos pegar
      o nome salvo no localStorage.

      Depois podemos conectar
      diretamente ao seu AuthSessionService.
    */

    const usuario =
      this.obterNomeUsuario();


    this.comentariosService.adicionar(

      jogo.nome,

      usuario,

      texto,

      this.estrelasSelecionadas()

    );


    this.novoComentario = '';

    this.estrelasSelecionadas.set(5);

    this.mensagemErro.set('');

  }


  obterNomeUsuario(): string {

    try {

      const sessao =
        localStorage.getItem(
          'stum.auth.session'
        );


      if (!sessao) {
        return 'Usuário';
      }


      const dados =
        JSON.parse(sessao);


      return (
        dados?.user?.nome ||
        dados?.nome ||
        'Usuário'
      );

    } catch {

      return 'Usuário';

    }

  }


  formatarData(
    data: string
  ): string {

    return new Intl.DateTimeFormat(
      'pt-BR',
      {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    ).format(
      new Date(data)
    );

  }


  // =========================
  // CARRINHO
  // =========================

  adicionarAoCarrinho() {

    const produto =
      this.produto();


    if (!produto) {
      return;
    }


    this.carrinhoService.adicionar({

      nome:
        produto.nome,

      preco:
        produto.preco,

      imagem:
        produto.imagem

    });

  }

}