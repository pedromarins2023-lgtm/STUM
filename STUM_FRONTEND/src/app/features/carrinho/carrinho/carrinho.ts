import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CarrinhoItem, CarrinhoService } from '../../../core/services/carrinho.service';
import { CartItemComponent } from '../cart-item/cart-item.component';
import { CartSummaryComponent } from '../cart-summary/cart-summary.component';

import { Footer } from '../../../shared/footer/footer';

import { Header } from '../../../shared/layout/header/header';


@Component({
  selector: 'app-carrinho',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CartItemComponent,
    CartSummaryComponent,
    Header,
    Footer
  ],
  templateUrl: './carrinho.html',
  styleUrls: ['./carrinho.css'],
})
export class Carrinho {
  private carrinhoService = inject(CarrinhoService);

  itens = this.carrinhoService.itens;
  quantidade = this.carrinhoService.quantidade;
  subtotal = this.carrinhoService.subtotal;
  total = this.carrinhoService.total;

  cupom = '';
  cupomError = '';
  desconto = 0;
  removendoId: string | null = null;

  quantidadeTexto = computed(() => {
    const total = this.quantidade();
    return total === 1 ? '1 item' : `${total} itens`;
  });

  faltamParaFreteGratis = computed(() => {
    const totalAtual = this.total();
    return totalAtual >= 200 ? 0 : 200 - totalAtual;
  });

  remover(itemId: string) {
    this.removendoId = itemId;

    window.setTimeout(() => {
      this.carrinhoService.remover(itemId);
      this.removendoId = null;
    }, 260);
  }

  limpar() {
    this.carrinhoService.limpar();
  }

  aumentarQuantidade(itemId: string) {
    this.carrinhoService.aumentarQuantidade(itemId);
  }

  diminuirQuantidade(itemId: string) {
    this.carrinhoService.diminuirQuantidade(itemId);
  }

  aplicarCupom() {
    const cupomNormalizado = this.cupom.trim().toUpperCase();

    if (!cupomNormalizado) {
      this.cupomError = 'Insira um código antes de aplicar.';
      this.desconto = 0;
      return;
    }

    const cuponsValidos: Record<string, number> = {
      STUM10: 10,
      NEON15: 15,
      CYBER20: 20,
    };

    if (!(cupomNormalizado in cuponsValidos)) {
      this.cupomError = 'Cupom inválido ou expirado.';
      this.desconto = 0;
      return;
    }

    this.cupomError = '';

    this.desconto = Number(
      (
        (this.total() * cuponsValidos[cupomNormalizado]) /
        100
      ).toFixed(2)
    );
  }

  get totalComDesconto() {
    return Math.max(0, this.total() - this.desconto);
  }

  get itensFila(): CarrinhoItem[] {
    return this.itens();
  }
}