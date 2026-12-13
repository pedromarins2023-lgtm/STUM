import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { API_URL } from '../api.config';

export interface JogoBiblioteca {
  id: string;
  nome: string;
  imagem: string;
  preco: number;
  pedidoId: string;
  comprouEm: string;
}

@Injectable({
  providedIn: 'root',
})
export class BibliotecaService {
  private readonly http = inject(HttpClient);

  listar(): Observable<JogoBiblioteca[]> {
    return this.http
      .get<JogoBiblioteca[]>(`${API_URL}/biblioteca`)
      .pipe(timeout({ first: 15000 }));
  }
}
