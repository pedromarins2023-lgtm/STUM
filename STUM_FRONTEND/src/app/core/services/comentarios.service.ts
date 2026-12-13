import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';

export interface Comentario {
  id: string;
  produtoId: string;
  usuario: string;
  texto: string;
  estrelas: number;
  data: string;
}

@Injectable({
  providedIn: 'root',
})
export class ComentariosService {
  private readonly http = inject(HttpClient);

  listar(produtoId: string): Observable<Comentario[]> {
    return this.http.get<Comentario[]>(
      `${API_URL}/produtos/${encodeURIComponent(produtoId)}/comentarios`,
    );
  }

  adicionar(produtoId: string, texto: string, estrelas: number): Observable<Comentario> {
    return this.http.post<Comentario>(
      `${API_URL}/produtos/${encodeURIComponent(produtoId)}/comentarios`,
      { texto, estrelas },
    );
  }
}
