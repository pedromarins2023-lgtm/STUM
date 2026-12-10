import {
  Component,
  OnDestroy,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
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

  email = '';

  senha = '';

  mostrarSenha = false;

  lembrarDeMim = true;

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


  entrar(): void {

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
    if (
      !/^\S+@\S+\.\S+$/
        .test(emailNormalizado)
    ) {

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


    // Simulação de processamento do login
    setTimeout(() => {

      const loginRealizado =
        this.authSessionService.loginDemo(
          emailNormalizado,
          this.senha
        );


      // Login inválido
      if (!loginRealizado) {

        this.mensagem.set(
          'E-mail ou senha inválidos.'
        );

        this.mensagemTipo.set('erro');

        this.carregando.set(false);

        return;
      }


      // Login realizado com sucesso
      this.mensagem.set(
        'Acesso autorizado. Bem-vindo ao universo STUM.'
      );

      this.mensagemTipo.set('sucesso');

      this.carregando.set(false);


      // Admin e usuário comum seguem para a página principal
      this.router.navigateByUrl(
        returnUrl
      );

    }, 950);
  }


  criarConta(): void {

    this.mensagem.set(
      'Fluxo de criação de conta disponível em breve.'
    );

    this.mensagemTipo.set('sucesso');
  }
}