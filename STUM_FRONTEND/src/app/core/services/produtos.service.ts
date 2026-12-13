import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { API_URL } from '../api.config';

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  imagem: string;
  imagens?: string[];
  tags?: string[];
  descricao: string;
  trailerUrl: string;
  steamAppId?: number;
}

interface SteamAppDetails {
  success: boolean;
  data?: {
    name?: string;
    header_image?: string;
    short_description?: string;
    genres?: Array<{ description: string }>;
    categories?: Array<{ description: string }>;
    screenshots?: Array<{ path_thumbnail: string; path_full: string }>;
    movies?: Array<{
      mp4?: { max?: string; '480'?: string };
      dash_h264?: string;
      thumbnail?: string;
    }>;
  };
}

type DetalhesSteam = NonNullable<SteamAppDetails['data']>;

@Injectable({
  providedIn: 'root'
})
export class ProdutosService {

  private http = inject(HttpClient);

  // Catálogo vindo da API (MongoDB)
  produtos = signal<Produto[]>([]);

  carregandoProdutos = signal(false);

  erroProdutos = signal(false);

  // Enriquecimento opcional com dados da Steam
  carregandoSteam = signal(false);

  erroSteam = signal(false);

  constructor() {
    this.carregar();
  }


  // =========================================================
  // CARREGAR CATÁLOGO DA API
  // =========================================================

  carregar(): void {
    this.carregandoProdutos.set(true);
    this.erroProdutos.set(false);

    this.http
      .get<Produto[]>(`${API_URL}/produtos`)
      .subscribe({
        next: (lista) => {
          this.produtos.set(lista);
          this.carregandoProdutos.set(false);
          this.enriquecerComSteam();
        },
        error: () => {
          this.erroProdutos.set(true);
          this.carregandoProdutos.set(false);
        }
      });
  }


  // =========================================================
  // ENRIQUECER COM DADOS DA STEAM
  // =========================================================

  private enriquecerComSteam(): void {
    const consultas = this.produtos().map((produto) => {
      const appId = produto.steamAppId;

      if (!appId) {
        return of({ id: produto.id, detalhes: null as DetalhesSteam | null });
      }

      return this.http
        .get<Record<string, SteamAppDetails>>(
          `/steam-api/api/appdetails?appids=${appId}&l=brazilian&cc=br`
        )
        .pipe(
          map((resposta) => ({
            id: produto.id,
            detalhes: resposta[appId]?.data ?? null
          })),
          catchError(() =>
            of({ id: produto.id, detalhes: null as DetalhesSteam | null })
          )
        );
    });

    if (consultas.length === 0) {
      return;
    }

    this.carregandoSteam.set(true);

    forkJoin(consultas).subscribe((resultados) => {
      const houveDadosSteam = resultados.some(({ detalhes }) => detalhes);

      const detalhesPorId = new Map(
        resultados.map(
          (resultado) =>
            [resultado.id, resultado.detalhes] as [string, DetalhesSteam | null]
        )
      );

      // Aplica sobre a lista atual, sem desfazer edições feitas nesse meio tempo
      this.produtos.update((lista) =>
        lista.map((produto) => {
          const detalhes = detalhesPorId.get(produto.id);

          return detalhes ? this.aplicarSteam(produto, detalhes) : produto;
        })
      );

      this.erroSteam.set(!houveDadosSteam);
      this.carregandoSteam.set(false);
    });
  }

  private aplicarSteam(produto: Produto, detalhes: DetalhesSteam): Produto {
    const imagens = [
      detalhes.header_image,
      ...(detalhes.screenshots ?? []).map(
        (screenshot) => screenshot.path_full
      )
    ].filter((imagem): imagem is string => Boolean(imagem));

    const trailerSteam = detalhes.movies
      ?.map((movie) =>
        movie.mp4?.max ??
        movie.mp4?.['480'] ??
        movie.dash_h264
      )
      .find((trailer): trailer is string => Boolean(trailer));

    const tagsSteam = this.obterTagsSteam(detalhes);

    return {
      ...produto,
      imagem: detalhes.header_image ?? produto.imagem,
      imagens: imagens.length > 0 ? imagens : produto.imagens,
      tags: tagsSteam.length > 0 ? tagsSteam : produto.tags,
      trailerUrl: trailerSteam ?? produto.trailerUrl
    };
  }

  private obterTagsSteam(detalhes: DetalhesSteam): string[] {
    const traducoes: Record<string, string> = {
      'Single-player': 'Um jogador',
      'Multi-player': 'Multijogador',
      'Co-op': 'Cooperativo',
      'Online Co-op': 'Cooperativo online',
      'Steam Achievements': 'Conquistas Steam',
      'Full controller support': 'Controle completo',
      'Steam Cloud': 'Salvamento na nuvem',
      'Remote Play Together': 'Jogo remoto'
    };

    const tags = [
      ...(detalhes.genres ?? []).map((genre) => genre.description),
      ...(detalhes.categories ?? []).map((category) => category.description)
    ]
      .filter((tag) => !this.ehRecursoDaSteam(tag))
      .map((tag) => traducoes[tag] ?? tag);

    return [...new Set(tags)].slice(0, 5);
  }

  private ehRecursoDaSteam(tag: string): boolean {
    return /steam|controller|family sharing|achievements|cloud|remote play|trading cards|workshop|steamvr|stats/i.test(tag);
  }

  private limparDescricao(descricao: string): string {
    return descricao
      .replace(/<[^>]*>/g, ' ')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }


  // =========================================================
  // ALTERAR PREÇO (SALVA NO BANCO; SOMENTE ADMINISTRADOR)
  // =========================================================

  alterarPreco(
    nome: string,
    novoPreco: number
  ): Observable<void> {

    const produto = this.produtos().find(
      (item) => item.nome === nome
    );

    if (!produto) {
      return throwError(() => new Error('Produto não encontrado.'));
    }

    return this.http
      .patch<Produto>(
        `${API_URL}/produtos/${produto.id}`,
        { preco: novoPreco }
      )
      .pipe(
        tap((atualizado) => {
          this.produtos.update((lista) =>
            lista.map((item) =>
              item.id === atualizado.id
                ? { ...item, preco: atualizado.preco }
                : item
            )
          );
        }),
        map((): void => undefined)
      );
  }

}