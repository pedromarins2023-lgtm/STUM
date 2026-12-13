import {
  Component,
  OnDestroy,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { AuthSessionService } from '../../../core/services/auth-session.service';

import { ArcadeGameComponent } from './arcade-game/arcade-game.component';

@Component({
  selector: 'app-login',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    ArcadeGameComponent
  ],

  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnDestroy {

  private readonly authSessionService =
    inject(AuthSessionService);

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);

  nome = '';

  email = '';

  senha = '';

  mostrarSenha = false;

  lembrarDeMim = true;

  modoCadastro = signal(false);

  carregando = signal(false);

  mensagem = signal('');

  mensagemTipo =
    signal<'sucesso' | 'erro' | ''>('');

  fase = signal(7);

  pontos = signal(98400);

  readonly energyDots =
    Array.from({ length: 28 });

  private faseTimer:
    number | undefined;


  constructor() {

    if (typeof window !== 'undefined') {

      this.faseTimer =
        window.setInterval(() => {

          this.fase.update(
            (valor) =>
              valor >= 99
                ? 7
                : valor + 1
          );

          this.pontos.update(
            (valor) => valor + 100
          );

        }, 6500);
    }
  }


  ngOnDestroy(): void {

    if (
      this.faseTimer !== undefined &&
      typeof window !== 'undefined'
    ) {

      window.clearInterval(
        this.faseTimer
      );
    }
  }


  alternarSenha(): void {

    this.mostrarSenha =
      !this.mostrarSenha;
  }


  // Decide se o formulário faz login ou cadastro
  enviar(): void {
    if (this.modoCadastro()) {

      this.cadastrar();

    } else {

      this.entrar();
    }
  }


  alternarModo(): void {

    this.modoCadastro.update(
      (valor) => !valor
    );

    this.mensagem.set('');

    this.mensagemTipo.set('');

    this.senha = '';

  }


  entrar(): void {

    if (this.carregando()) {

      return;
    }

    this.mensagem.set('');

    this.mensagemTipo.set('');


    // Verifica se os campos foram preenchidos
    if (!this.email || !this.senha) {

      this.mensagem.set(
        'Preencha o e-mail e a senha para entrar no sistema.'
      );

      this.mensagemTipo.set('erro');

      return;
    }


    // Normaliza o e-mail
    const emailNormalizado =
      this.email
        .trim()
        .toLowerCase();


    // Valida o e-mail
    if (!/^\S+@\S+\.\S+$/.test(emailNormalizado)) {

      this.mensagem.set(
        'Informe um e-mail válido para continuar.'
      );

      this.mensagemTipo.set('erro');

      return;
    }


    // Valida o tamanho da senha
    if (this.senha.length < 6) {

      this.mensagem.set(
        'Senha inválida. Use ao menos 6 caracteres.'
      );

      this.mensagemTipo.set('erro');

      return;
    }


    // Página para onde o usuário deve voltar
    const returnUrl =
      this.route
        .snapshot
        .queryParamMap
        .get('returnUrl') || '/produtos';


    this.carregando.set(true);


    this.authSessionService
      .login(emailNormalizado, this.senha)
      .subscribe({

        next: () => {

          this.mensagem.set(
            'Acesso autorizado. Bem-vindo ao universo STUM.'
          );

          this.mensagemTipo.set('sucesso');

          this.carregando.set(false);

          this.router.navigateByUrl(returnUrl);
        },

        error: (erro: HttpErrorResponse) => {

          this.mensagem.set(
            erro.status === 401
              ? 'E-mail ou senha inválidos.'
              : 'Não foi possível entrar. Verifique se o servidor está ativo.'
          );

          this.mensagemTipo.set('erro');

          this.carregando.set(false);
        },
      });
  }


  cadastrar(): void {

    if (this.carregando()) {

      return;
    }

    this.mensagem.set('');

    this.mensagemTipo.set('');


    const nomeLimpo =
      this.nome.trim();

    const emailNormalizado =
      this.email
        .trim()
        .toLowerCase();


    if (nomeLimpo.length < 2) {

      this.mensagem.set(
        'Informe seu nome com pelo menos 2 letras.'
      );

      this.mensagemTipo.set('erro');

      return;
    }


    if (!/^\S+@\S+\.\S+$/.test(emailNormalizado)) {

      this.mensagem.set(
        'Informe um e-mail válido para continuar.'
      );

      this.mensagemTipo.set('erro');

      return;
    }


    if (this.senha.length < 8) {

      this.mensagem.set(
        'A senha precisa ter pelo menos 8 caracteres.'
      );

      this.mensagemTipo.set('erro');

      return;
    }


    const returnUrl =
      this.route
        .snapshot
        .queryParamMap
        .get('returnUrl') || '/produtos';


    this.carregando.set(true);


    this.authSessionService
      .cadastrar(nomeLimpo, emailNormalizado, this.senha)
      .subscribe({

        next: () => {

          this.mensagem.set(
            'Conta criada. Bem-vindo ao universo STUM.'
          );

          this.mensagemTipo.set('sucesso');

          this.carregando.set(false);

          this.router.navigateByUrl(returnUrl);
        },

        error: (erro: HttpErrorResponse) => {

          this.mensagem.set(
            erro.status === 409
              ? 'Este e-mail já está cadastrado.'
              : erro.status === 400
                ? 'Dados inválidos. Confira o nome, o e-mail e a senha.'
                : 'Não foi possível criar a conta. Verifique se o servidor está ativo.'
          );

          this.mensagemTipo.set('erro');

          this.carregando.set(false);
        },
      });
  }

}