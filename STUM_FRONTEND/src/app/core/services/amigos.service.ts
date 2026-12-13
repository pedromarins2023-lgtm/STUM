import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';

export interface UsuarioAmigo {
  id: string;
  nome: string;
  fotoPerfil: string | null;
}

export interface ResultadoBuscaAmigo extends UsuarioAmigo {
  estadoAmizade: 'nenhuma' | 'enviada' | 'recebida' | 'amigo';
  solicitacaoId: string | null;
}

export interface SolicitacaoAmizade {
  id: string;
  usuario: UsuarioAmigo;
}

export interface SolicitacoesAmizade {
  recebidas: SolicitacaoAmizade[];
  enviadas: SolicitacaoAmizade[];
}

export interface PerfilPublico extends UsuarioAmigo {
  jogos: Array<{
    id: string;
    nome: string;
    imagem: string;
  }>;
}

export interface RespostaAmizade {
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class AmigosService {
  private readonly http = inject(HttpClient);

  buscar(nome: string): Observable<ResultadoBuscaAmigo[]> {
    const params = new HttpParams().set('q', nome);
    return this.http.get<ResultadoBuscaAmigo[]>(
      `${API_URL}/amigos/buscar`,
      { params },
    );
  }

  listar(): Observable<UsuarioAmigo[]> {
    return this.http.get<UsuarioAmigo[]>(`${API_URL}/amigos`);
  }

  listarSolicitacoes(): Observable<SolicitacoesAmizade> {
    return this.http.get<SolicitacoesAmizade>(
      `${API_URL}/amigos/solicitacoes`,
    );
  }

  verPerfil(usuarioId: string): Observable<PerfilPublico> {
    return this.http.get<PerfilPublico>(
      `${API_URL}/amigos/perfis/${encodeURIComponent(usuarioId)}`,
    );
  }

  solicitar(usuarioId: string): Observable<RespostaAmizade> {
    return this.http.post<RespostaAmizade>(
      `${API_URL}/amigos/solicitacoes/${encodeURIComponent(usuarioId)}`,
      {},
    );
  }

  aceitar(solicitacaoId: string): Observable<RespostaAmizade> {
    return this.http.post<RespostaAmizade>(
      `${API_URL}/amigos/solicitacoes/${encodeURIComponent(solicitacaoId)}/aceitar`,
      {},
    );
  }

  recusar(solicitacaoId: string): Observable<RespostaAmizade> {
    return this.http.delete<RespostaAmizade>(
      `${API_URL}/amigos/solicitacoes/${encodeURIComponent(solicitacaoId)}`,
    );
  }
}
