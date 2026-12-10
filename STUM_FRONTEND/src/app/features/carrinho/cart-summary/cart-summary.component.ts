import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-cart-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside class="summary-card" aria-label="Resumo do carrinho">
      <div class="summary-header">
        <p class="summary-kicker">Resumo</p>
        <span class="secure-badge"> Compra 100% segura</span>
      </div>

      <div class="summary-lines">
        <div class="summary-line">
          <span>Subtotal</span>
          <strong>R$ {{ subtotal.toFixed(2) }}</strong>
        </div>

        <div class="summary-line summary-line--discount" *ngIf="desconto > 0">
          <span>Desconto</span>
          <strong>- R$ {{ desconto.toFixed(2) }}</strong>
        </div>

        <div class="summary-line summary-line--total">
          <span>Total</span>
          <strong class="total-number">R$ {{ total.toFixed(2) }}</strong>
        </div>
      </div>

      <div class="coupon-box">
        <label class="coupon-label" for="cupom">Cupom</label>
        <div class="coupon-row">
          <input id="cupom" type="text" [value]="cupom" (input)="cupomChange.emit($any($event.target).value)" placeholder="Cupom / código" />
          <button type="button" (click)="apply.emit()">Aplicar</button>
        </div>
        <p class="coupon-error" *ngIf="cupomError">{{ cupomError }}</p>
      </div>

      <div class="payment-strip" aria-label="Formas de pagamento aceitas">
        <span>Pix</span>
        <span>Cartões</span>
        <span>Wallet</span>
      </div>

      <div class="frete-bar" *ngIf="faltamParaFreteGratis > 0">
        <span>Faltam <strong>R$ {{ faltamParaFreteGratis.toFixed(2) }}</strong> para desbloquear frete grátis</span>
      </div>

     
    </aside>
  `,
  styleUrls: ['./cart-summary.component.css'],
})
export class CartSummaryComponent {
  @Input() subtotal = 0;
  @Input() desconto = 0;
  @Input() total = 0;
  @Input() cupom = '';
  @Input() cupomError = '';
  @Input() faltamParaFreteGratis = 0;
  @Output() cupomChange = new EventEmitter<string>();
  @Output() apply = new EventEmitter<void>();
  @Output() checkout = new EventEmitter<void>();
}
