import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';

export type MetodoPagamento = 'pix' | 'cartao';

export interface PedidoCriado {
  id: string;
  itens: Array<{
    id: string;
    nome: string;
    preco: number;
    imagem: string;
  }>;
  total: number;
  metodoPagamento: MetodoPagamento;
  status: 'pendente' | 'pago' | 'cancelado';
  criadoEm: string;
}

@Injectable({
  providedIn: 'root',
})
export class PedidosService {
  private readonly http = inject(HttpClient);

  criar(produtoIds: string[], metodoPagamento: MetodoPagamento): Observable<PedidoCriado> {
    return this.http.post<PedidoCriado>(`${API_URL}/pedidos`, {
      produtoIds,
      metodoPagamento,
    });
  }
}
