import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthSessionService } from '../../../core/services/auth-session.service';
import {
  CarrinhoItem,
  CarrinhoService
} from '../../../core/services/carrinho.service';
import { PedidosService } from '../../../core/services/pedidos.service';
import type { MetodoPagamento } from '../../../core/services/pedidos.service';

import { Footer } from '../../../shared/footer/footer';
import { Header } from '../../../shared/layout/header/header';

type MetodoSelecionado = MetodoPagamento | null;

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    Header,
    Footer
  ],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css'],
})
export class Checkout {

  private readonly carrinhoService = inject(CarrinhoService);
  private readonly authSessionService = inject(AuthSessionService);
  private readonly pedidosService = inject(PedidosService);

  itens = this.carrinhoService.itens;
  total = this.carrinhoService.total;
  quantidade = this.carrinhoService.quantidade;

  mensagemErro = signal<string | null>(null);
  compraFinalizada = signal(false);
  metodoPagamento = signal<MetodoSelecionado>(null);
  processando = signal(false);
  billingOpen = signal(false);

  checkoutBloqueado = computed(() => this.itens().length === 0);

  quantidadeTexto = computed(() => {
    const totalItens = this.quantidade();

    return totalItens === 1
      ? '1 item no pedido'
      : `${totalItens} itens no pedido`;
  });

  formulario = new FormGroup({
    nome: new FormControl('', [Validators.required]),
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    faturamentoNome: new FormControl(''),
    cnpj: new FormControl(''),
    numeroCartao: new FormControl(''),
    nomeCartao: new FormControl(''),
    validadeCartao: new FormControl(''),
    cvvCartao: new FormControl(''),
    parcelas: new FormControl('1x'),
  });

  constructor() {
    const sessao = this.authSessionService.session();

    if (sessao?.user?.email) {
      this.formulario
        .get('email')
        ?.setValue(sessao.user.email);
    }
  }

  formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  }

  get precoTotal(): number {
    return this.total();
  }

  get textoBotao(): string {
    if (!this.metodoPagamento()) {
      return 'Continuar para pagamento →';
    }

    if (this.metodoPagamento() === 'pix') {
      return `Pagar ${this.formatarMoeda(this.precoTotal)} com Pix →`;
    }

    return `Confirmar pagamento de ${this.formatarMoeda(this.precoTotal)} →`;
  }

  get emailInvalido(): boolean {
    const emailControl = this.formulario.get('email');

    return !!(
      emailControl &&
      emailControl.invalid &&
      emailControl.touched
    );
  }

  get formularioValido(): boolean {
    const nomeValido =
      this.formulario.get('nome')?.valid ?? false;

    const emailValido =
      this.formulario.get('email')?.valid ?? false;

    return nomeValido &&
      emailValido &&
      !!this.metodoPagamento();
  }

  get metodosAtivos(): Array<{
    key: 'pix' | 'cartao';
    label: string;
    description: string;
    badge?: string;
  }> {
    return [
      {
        key: 'pix',
        label: 'Pix',
        description: 'Aprovação rápida',
        badge: 'Recomendado',
      },
      {
        key: 'cartao',
        label: 'Cartão de crédito',
        description: 'Pague em até 12x sem juros',
      },
    ];
  }

  selecionarMetodo(metodo: MetodoSelecionado): void {
    this.metodoPagamento.set(metodo);
    this.mensagemErro.set(null);
  }

  formatarNumeroCartao(valor: string): string {
    const digits = (valor || '')
      .replace(/\D/g, '')
      .slice(0, 16);

    return digits
      .replace(/(.{4})/g, '$1 ')
      .trim();
  }

  formatarValidade(valor: string): string {
    const digits = (valor || '')
      .replace(/\D/g, '')
      .slice(0, 4);

    if (digits.length <= 2) {
      return digits;
    }

    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  formatarCpfOuCnpj(valor: string): string {
    const digits = (valor || '')
      .replace(/\D/g, '')
      .slice(0, 14);

    if (digits.length <= 11) {
      return digits
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(
          /(\d{3})(\d{1,2})$/,
          '$1-$2'
        );
    }

   return digits
  .replace(/(\d{2})(\d)/, '$1.$2')
  .replace(/(\d{3})(\d)/, '$1.$2')
  .replace(/(\d{3})(\d)/, '$1/$2')
  .replace(
    /(\d{4})(\d{1,2})$/,
    '$1-$2'
  );
  }

  validarEmailAoSair(): void {
    const email = this.formulario.get('email');

    if (!email) {
      return;
    }

    email.markAsTouched();
    email.updateValueAndValidity();

    if (email.invalid) {
      this.mensagemErro.set(
        'ACCESS DENIED // informe um e-mail válido para receber sua chave.'
      );

      return;
    }

    if (this.mensagemErro()?.includes('e-mail válido')) {
      this.mensagemErro.set(null);
    }
  }

  async finalizar(): Promise<void> {
    this.mensagemErro.set(null);

    if (this.checkoutBloqueado()) {
      this.mensagemErro.set(
        'Seu carrinho está vazio. Adicione itens antes de continuar.'
      );

      return;
    }

    this.formulario.markAllAsTouched();

    if (
      this.formulario.get('nome')?.invalid ||
      this.formulario.get('email')?.invalid
    ) {
      this.mensagemErro.set(
        'ACCESS DENIED // informe um e-mail válido para receber sua chave.'
      );

      return;
    }

    const metodoSelecionado = this.metodoPagamento();

    if (!metodoSelecionado) {
      this.mensagemErro.set(
        'Selecione um método de pagamento para continuar.'
      );

      return;
    }

    if (metodoSelecionado === 'cartao') {
      const numero =
        this.formulario.get('numeroCartao')?.value ?? '';

      const nomeCartao =
        this.formulario.get('nomeCartao')?.value ?? '';

      const validade =
        this.formulario.get('validadeCartao')?.value ?? '';

      const cvv =
        this.formulario.get('cvvCartao')?.value ?? '';

      if (
        !numero ||
        numero.replace(/\D/g, '').length < 16
      ) {
        this.mensagemErro.set(
          'Informe o número do cartão corretamente.'
        );

        return;
      }

      if (!nomeCartao || !validade || !cvv) {
        this.mensagemErro.set(
          'Complete os dados do cartão antes de confirmar.'
        );

        return;
      }
    }

    this.processando.set(true);

    try {
      await firstValueFrom(
        this.pedidosService.criar(
          this.itens().map((item) => item.id),
          metodoSelecionado,
        ),
      );

      this.compraFinalizada.set(true);
      this.carrinhoService.limpar();
      this.formulario.reset();
    } catch (error) {
      if (!(error instanceof HttpErrorResponse)) {
        throw error;
      }

      const mensagem = error.error?.message;
      this.mensagemErro.set(
        Array.isArray(mensagem)
          ? mensagem.join(' ')
          : typeof mensagem === 'string'
            ? mensagem
            : 'Não foi possível registrar o pedido. Tente novamente.',
      );
    } finally {
      this.processando.set(false);
    }
  }

  onCardNumberInput(event: Event): void {
    const target = event.target as HTMLInputElement;

    target.value =
      this.formatarNumeroCartao(target.value);
  }

  onVisaDateInput(event: Event): void {
    const target = event.target as HTMLInputElement;

    target.value =
      this.formatarValidade(target.value);
  }

  onCnnInput(event: Event): void {
    const target = event.target as HTMLInputElement;

    target.value = (target.value || '')
      .replace(/\D/g, '')
      .slice(0, 4);
  }

  onBillingInput(
    event: Event,
    field: 'faturamentoNome' | 'cnpj'
  ): void {
    const target = event.target as HTMLInputElement;

    if (field === 'cnpj') {
      target.value =
        this.formatarCpfOuCnpj(target.value);
    }
  }

  get itemsPedido(): CarrinhoItem[] {
    return this.itens();
  }
}