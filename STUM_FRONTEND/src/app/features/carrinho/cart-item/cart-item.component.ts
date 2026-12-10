import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface CartItemData {
  id: string;
  nome: string;
  preco: number;
  imagem: string;
  plataforma: string;
  edicao: string;
  quantidade: number;
}

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="cart-item" [class.cart-item--removing]="removing" aria-live="polite">
      <div class="cart-item__cover-wrap">
        <img class="cart-item__cover" [src]="item.imagem" [alt]="item.nome" />
      </div>

      <div class="cart-item__content">
        <div class="cart-item__meta">
          <div>
            <h3>{{ item.nome }}</h3>
            <p class="cart-item__details">{{ item.plataforma }} · {{ item.edicao }}</p>
          </div>
          <span class="cart-item__price">R$ {{ item.preco.toFixed(2) }}</span>
        </div>

        <div class="cart-item__actions">
          <div class="cart-item__stepper" aria-label="Controle de quantidade">
            <button type="button" class="stepper-btn" (click)="decrement.emit(item.id)" [disabled]="item.quantidade <= 1" aria-label="Diminuir quantidade">−</button>
            <span class="stepper-value">{{ item.quantidade }}</span>
            <button type="button" class="stepper-btn" (click)="increment.emit(item.id)" aria-label="Aumentar quantidade">+</button>
          </div>

          <div class="cart-item__subtotal">
            <span>Subtotal</span>
            <strong>R$ {{ subtotal.toFixed(2) }}</strong>
          </div>

          <button type="button" class="remove-btn" (click)="remove.emit(item.id)" aria-label="Remover item do carrinho" title="Remover item">
            <span aria-hidden="true">🗑</span>
          </button>
        </div>
      </div>
    </article>
  `,
  styleUrls: ['./cart-item.component.css'],
})
export class CartItemComponent {
  @Input() item!: CartItemData;
  @Input() removing = false;
  @Output() increment = new EventEmitter<string>();
  @Output() decrement = new EventEmitter<string>();
  @Output() remove = new EventEmitter<string>();

  get subtotal(): number {
    return this.item.preco * this.item.quantidade;
  }
}
