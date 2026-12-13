import {
  HttpErrorResponse,
} from '@angular/common/http';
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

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
import type { Comentario } from '../../../core/services/comentarios.service';
import { obterIniciais } from '../../../core/utils/iniciais-nome';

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
  readonly extrairIniciais = obterIniciais;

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

  private comentariosProdutoCarregado: string | null = null;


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

    effect(() => {
      const produtoId = this.produto()?.id;
      if (!produtoId || produtoId === this.comentariosProdutoCarregado) {
        return;
      }

      this.comentariosProdutoCarregado = produtoId;
      this.comentarios.set([]);
      this.carregandoComentarios.set(true);
      this.erroCarregamentoComentarios.set('');

      this.comentariosService
        .listar(produtoId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (comentarios) => {
            this.comentarios.set(comentarios);
            this.carregandoComentarios.set(false);
          },
          error: (error: unknown) => {
            this.erroCarregamentoComentarios.set(
              error instanceof HttpErrorResponse
                ? this.mensagemHttp(
                    error,
                    'Não foi possível carregar as avaliações.',
                  )
                : 'Não foi possível carregar as avaliações.',
            );
            this.carregandoComentarios.set(false);
          },
        });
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


  comentarios = signal<Comentario[]>([]);

  carregandoComentarios = signal(true);

  erroCarregamentoComentarios = signal('');

  enviandoComentario = signal(false);

  mediaAvaliacoes = computed(() => {
    const comentarios = this.comentarios();
    if (comentarios.length === 0) {
      return 0;
    }

    return comentarios.reduce(
      (total, comentario) => total + comentario.estrelas,
      0,
    ) / comentarios.length;
  });


  selecionarEstrelas(
    quantidade: number
  ): void {

    this.estrelasSelecionadas.set(
      quantidade
    );

  }


  async enviarComentario(): Promise<void> {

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


    if (this.enviandoComentario()) {
      return;
    }

    this.enviandoComentario.set(true);

    try {
      const comentario = await firstValueFrom(
        this.comentariosService.adicionar(
          jogo.id,
          texto,
          this.estrelasSelecionadas(),
        ),
      );

      this.comentarios.update((lista) => [comentario, ...lista]);
      this.novoComentario = '';
      this.estrelasSelecionadas.set(5);
      this.mensagemErro.set('');
    } catch (error) {
      if (!(error instanceof HttpErrorResponse)) {
        throw error;
      }

      this.mensagemErro.set(
        this.mensagemHttp(
          error,
          'Não foi possível enviar sua avaliação.',
        ),
      );
    } finally {
      this.enviandoComentario.set(false);
    }
  }

  private mensagemHttp(
    error: HttpErrorResponse,
    fallback: string,
  ): string {
    if (error.status === 401) {
      return 'Entre na sua conta para enviar uma avaliação.';
    }

    const mensagem = error.error?.message;
    if (Array.isArray(mensagem)) {
      return mensagem.join(' ');
    }

    return typeof mensagem === 'string' ? mensagem : fallback;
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

      id:
        produto.id,

      nome:
        produto.nome,

      preco:
        produto.preco,

      imagem:
        produto.imagem

    });

  }

}