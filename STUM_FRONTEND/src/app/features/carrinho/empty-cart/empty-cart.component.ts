import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="empty-cart" aria-live="polite">
      <div class="empty-cart__icon" aria-hidden="true"></div>
      <h2>Seu carrinho está vazio</h2>
      <p>Explore o catálogo e encontre seu próximo jogo favorito.</p>
      <a routerLink="/produtos" class="empty-cart__cta">Explorar jogos</a>
    </section>
  `,
  styleUrls: ['./empty-cart.component.css'],
})
export class EmptyCartComponent {}
