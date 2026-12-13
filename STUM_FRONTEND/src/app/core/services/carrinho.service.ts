import { computed, Injectable, signal } from '@angular/core';

export interface CarrinhoItem {
  id: string;
  nome: string;
  preco: number;
  imagem: string;
  plataforma: string;
  edicao: string;
  quantidade: number;
}

@Injectable({
  providedIn: 'root',
})
export class CarrinhoService {
  private carrinho = signal<CarrinhoItem[]>([]);

  itens = computed(() => this.carrinho());

  quantidade = computed(() =>
    this.carrinho().reduce((total, item) => total + item.quantidade, 0)
  );

  subtotal = computed(() =>
    this.carrinho().reduce((total, item) => total + item.preco * item.quantidade, 0)
  );

  total = this.subtotal;

  adicionar(
    produto: Pick<CarrinhoItem, 'id' | 'nome' | 'preco'> &
      Partial<CarrinhoItem>
  ) {
    const itemNormalizado: CarrinhoItem = {
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      imagem: produto.imagem ?? '/assets/placeholder-game-cover.png',
      plataforma: produto.plataforma ?? 'PC',
      edicao: produto.edicao ?? 'Standard',
      quantidade: produto.quantidade ?? 1,
    };

    this.carrinho.update((lista) => {
      const indice = lista.findIndex((item) => item.id === itemNormalizado.id);

      if (indice >= 0) {
        const proximo = [...lista];
        const atual = proximo[indice];
        proximo[indice] = {
          ...atual,
          quantidade: atual.quantidade + itemNormalizado.quantidade,
        };
        return proximo;
      }

      return [...lista, itemNormalizado];
    });
  }

  aumentarQuantidade(id: string) {
    this.carrinho.update((lista) =>
      lista.map((item) =>
        item.id === id ? { ...item, quantidade: item.quantidade + 1 } : item
      )
    );
  }

  diminuirQuantidade(id: string) {
    this.carrinho.update((lista) =>
      lista
        .map((item) =>
          item.id === id && item.quantidade > 1
            ? { ...item, quantidade: item.quantidade - 1 }
            : item
        )
        .filter((item) => item.quantidade > 0)
    );
  }

  limpar() {
    this.carrinho.set([]);
  }

  remover(id: string) {
    this.carrinho.update((lista) => lista.filter((item) => item.id !== id));
  }
}