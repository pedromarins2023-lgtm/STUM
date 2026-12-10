import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthSessionService } from '../../core/services/auth-session.service';
import { BibliotecaService } from '../../core/services/biblioteca';

import { Header } from '../../shared/layout/header/header';
import { Footer } from '../../shared/footer/footer';


@Component({
  selector: 'app-perfil',

  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    Header,
    Footer
  ],

  templateUrl: './perfil.html',

  styleUrl: './perfil.css'
})


export class Perfil {

  // =========================================================
  // SERVIÇOS
  // =========================================================

  readonly authSession =
    inject(AuthSessionService);

  readonly bibliotecaService =
    inject(BibliotecaService);


  // =========================================================
  // USUÁRIO LOGADO
  // =========================================================

  readonly usuario =
    this.authSession.user;


  // =========================================================
  // NOME DO USUÁRIO
  // =========================================================

  nomeUsuario =
    signal(
      this.authSession.userName()
      ?? 'Jogador'
    );


  // =========================================================
  // E-MAIL
  // =========================================================

  readonly emailUsuario =
    computed(() => {

      return this.authSession.userEmail()
        ?? 'usuario@stum.com';

    });


  // =========================================================
  // FOTO DE PERFIL
  // =========================================================

  readonly fotoPerfil =
    this.authSession.fotoPerfil;


  // =========================================================
  // JOGOS DA BIBLIOTECA
  // =========================================================

  jogosBiblioteca =
    signal(
      this.bibliotecaService.getJogos()
    );


  // =========================================================
  // QUANTIDADE DE JOGOS
  // =========================================================

  quantidadeJogos =
    computed(() => {

      return this.jogosBiblioteca().length;

    });


  // =========================================================
  // MODO DE EDIÇÃO
  // =========================================================

  editando =
    signal(false);


  // =========================================================
  // MENSAGEM
  // =========================================================

  mensagem =
    signal('');


  // =========================================================
  // ABRIR EDIÇÃO
  // =========================================================

  abrirEdicao(): void {

    this.editando.set(true);

    this.mensagem.set('');

  }


  // =========================================================
  // CANCELAR EDIÇÃO
  // =========================================================

  cancelarEdicao(): void {

    this.editando.set(false);

    this.nomeUsuario.set(
      this.authSession.userName()
      ?? 'Jogador'
    );

    this.mensagem.set('');

  }


  // =========================================================
  // ALTERAR NOME
  // =========================================================

  atualizarNome(event: Event): void {

    const input =
      event.target as HTMLInputElement;


    this.nomeUsuario.set(
      input.value
    );

  }


  // =========================================================
  // SALVAR PERFIL
  // =========================================================

  salvarPerfil(): void {

    const nome =
      this.nomeUsuario()
        .trim();


    if (!nome) {

      this.mensagem.set(
        'Digite um nome de usuário.'
      );

      return;

    }


    this.authSession.atualizarNome(
      nome
    );


    this.nomeUsuario.set(
      nome
    );


    this.editando.set(
      false
    );


    this.mensagem.set(
      'Perfil atualizado com sucesso!'
    );

  }


  // =========================================================
  // ALTERAR FOTO
  // =========================================================

  alterarFoto(event: Event): void {

    const input =
      event.target as HTMLInputElement;


    const arquivo =
      input.files?.[0];


    if (!arquivo) {
      return;
    }


    if (
      !arquivo.type.startsWith('image/')
    ) {

      this.mensagem.set(
        'Selecione um arquivo de imagem válido.'
      );

      return;

    }


    // =======================================================
    // LEITOR DO ARQUIVO
    // =======================================================

    const leitor =
      new FileReader();


    leitor.onload = () => {

      const resultado =
        leitor.result;


      if (
        typeof resultado === 'string'
      ) {

        this.authSession.atualizarFotoPerfil(
          resultado
        );


        this.mensagem.set(
          'Foto de perfil atualizada!'
        );

      }

    };


    leitor.readAsDataURL(
      arquivo
    );

  }


  // =========================================================
  // SAIR DA CONTA
  // =========================================================

  sair(): void {

    this.authSession.logout();

  }

}