import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';

export interface MensagemChat {
  id: string;
  remetenteId: string;
  destinatarioId: string;
  texto: string;
  enviadoEm: string;
}

export interface ResumoNotificacoes {
  mensagensNaoLidas: number;
  mensagensPorAmigo: Record<string, number>;
  solicitacoesRecebidas: number;
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private readonly http = inject(HttpClient);

  listar(amigoId: string, apos?: string): Observable<MensagemChat[]> {
    let params = new HttpParams();
    if (apos) {
      params = params.set('apos', apos);
    }

    return this.http.get<MensagemChat[]>(
      `${API_URL}/chat/${encodeURIComponent(amigoId)}/mensagens`,
      { params },
    );
  }

  marcarLidas(
    amigoId: string,
    ate: string,
  ): Observable<{ marcadasLidas: number }> {
    const params = new HttpParams().set('ate', ate);
    return this.http.patch<{ marcadasLidas: number }>(
      `${API_URL}/chat/${encodeURIComponent(amigoId)}/lidas`,
      {},
      { params },
    );
  }

  notificacoes(): Observable<ResumoNotificacoes> {
    return this.http.get<ResumoNotificacoes>(`${API_URL}/chat/notificacoes`);
  }

  enviar(amigoId: string, texto: string): Observable<MensagemChat> {
    return this.http.post<MensagemChat>(
      `${API_URL}/chat/${encodeURIComponent(amigoId)}/mensagens`,
      { texto },
    );
  }
}
