import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthSessionService } from '../../core/services/auth-session.service';
import { BibliotecaService } from '../../core/services/biblioteca';
import type { JogoBiblioteca } from '../../core/services/biblioteca';
import { obterIniciais } from '../../core/utils/iniciais-nome';

import { Header } from '../../shared/layout/header/header';
import { Footer } from '../../shared/footer/footer';


@Component({
  selector: 'app-perfil',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    Header,
    Footer
  ],

  templateUrl: './perfil.html',

  styleUrl: './perfil.css'
})


export class Perfil implements OnInit {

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

  readonly iniciaisPerfil = computed(() =>
    obterIniciais(this.nomeUsuario()),
  );


  // =========================================================
  // JOGOS DA BIBLIOTECA
  // =========================================================

  jogosBiblioteca = signal<JogoBiblioteca[]>([]);

  carregandoBiblioteca = signal(true);

  erroBiblioteca = signal<string | null>(null);

  senhaAtual = '';

  novaSenha = '';

  confirmarNovaSenha = '';

  salvandoSenha = signal(false);

  mensagemSenha = signal('');

  tipoMensagemSenha = signal<'sucesso' | 'erro' | ''>('');


  // =========================================================
  // QUANTIDADE DE JOGOS
  // =========================================================

  quantidadeJogos =
    computed(() => {

      return this.jogosBiblioteca().length;

    });

  ngOnInit(): void {
    this.bibliotecaService.listar().subscribe({
      next: (jogos) => {
        this.jogosBiblioteca.set(jogos);
        this.carregandoBiblioteca.set(false);
      },
      error: (error: unknown) => {
        this.erroBiblioteca.set(
          error instanceof HttpErrorResponse && error.status === 401
            ? 'Sua sessão expirou. Entre novamente para acessar sua biblioteca.'
            : 'A biblioteca não respondeu. Verifique o backend e a conexão com o banco de dados.',
        );
        this.carregandoBiblioteca.set(false);
      },
    });
  }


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

  salvandoPerfil = signal(false);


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
    if (this.salvandoPerfil()) {
      return;
    }

    const nome =
      this.nomeUsuario()
        .trim();


    if (!nome) {

      this.mensagem.set(
        'Digite um nome de usuário.'
      );

      return;

    }

    const fotoPerfil = this.fotoPerfil();
    const dados = {
      nome,
      ...(fotoPerfil && fotoPerfil.length <= 70_000 ? { fotoPerfil } : {}),
    };

    this.salvandoPerfil.set(true);

    this.authSession.atualizarPerfil(dados).subscribe({
      next: () => {
        this.nomeUsuario.set(nome);
        this.editando.set(false);
        this.mensagem.set('Perfil atualizado com sucesso!');
        this.salvandoPerfil.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          erro.status === 401
            ? 'Sua sessão expirou. Entre novamente para atualizar o perfil.'
            : 'Não foi possível salvar o perfil. Tente novamente.',
        );
        this.salvandoPerfil.set(false);
      },
    });

  }

  alterarSenha(): void {
    if (this.salvandoSenha()) {
      return;
    }

    this.mensagemSenha.set('');
    this.tipoMensagemSenha.set('');

    if (!this.senhaAtual) {
      this.mensagemSenha.set('Informe sua senha atual.');
      this.tipoMensagemSenha.set('erro');
      return;
    }

    if (this.novaSenha.length < 8 || this.novaSenha.length > 72) {
      this.mensagemSenha.set('A nova senha deve ter entre 8 e 72 caracteres.');
      this.tipoMensagemSenha.set('erro');
      return;
    }

    if (this.novaSenha !== this.confirmarNovaSenha) {
      this.mensagemSenha.set('As novas senhas não coincidem.');
      this.tipoMensagemSenha.set('erro');
      return;
    }

    this.salvandoSenha.set(true);

    this.authSession.alterarSenha(this.senhaAtual, this.novaSenha).subscribe({
      next: (resposta) => {
        this.senhaAtual = '';
        this.novaSenha = '';
        this.confirmarNovaSenha = '';
        this.mensagemSenha.set(resposta.message);
        this.tipoMensagemSenha.set('sucesso');
        this.salvandoSenha.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        const mensagemServidor =
          typeof erro.error?.message === 'string'
            ? erro.error.message
            : '';

        this.mensagemSenha.set(
          erro.status === 401
            ? 'Sua sessão expirou. Entre novamente para alterar a senha.'
            : mensagemServidor ||
                'Não foi possível alterar a senha. Verifique a senha atual e tente novamente.',
        );
        this.tipoMensagemSenha.set('erro');
        this.salvandoSenha.set(false);
      },
    });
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


    if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {

      this.mensagem.set(
        'Use uma imagem JPG, PNG ou WEBP.'
      );

      return;

    }

    if (arquivo.size > 5_000_000) {
      this.mensagem.set('A imagem deve ter no máximo 5 MB.');
      return;
    }

    const leitor =
      new FileReader();

    leitor.onload = () => {

      const resultado =
        leitor.result;


      if (
        typeof resultado === 'string'
      ) {
        const imagem = new Image();

        imagem.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 128;
          canvas.height = 128;
          const contexto = canvas.getContext('2d');

          if (!contexto) {
            this.mensagem.set('Não foi possível processar a imagem.');
            return;
          }

          const escala = Math.min(
            128 / imagem.naturalWidth,
            128 / imagem.naturalHeight,
          );
          const largura = imagem.naturalWidth * escala;
          const altura = imagem.naturalHeight * escala;
          contexto.drawImage(
            imagem,
            (128 - largura) / 2,
            (128 - altura) / 2,
            largura,
            altura,
          );

          const fotoPerfil = canvas.toDataURL('image/jpeg', 0.7);
          if (fotoPerfil.length > 70_000) {
            this.mensagem.set('A imagem ficou muito grande. Escolha outra.');
            return;
          }

          this.salvandoPerfil.set(true);
          this.authSession.atualizarPerfil({ fotoPerfil }).subscribe({
            next: () => {
              this.mensagem.set('Foto de perfil atualizada!');
              this.salvandoPerfil.set(false);
            },
            error: (erro: HttpErrorResponse) => {
              this.mensagem.set(
                erro.status === 401
                  ? 'Sua sessão expirou. Entre novamente para atualizar a foto.'
                  : 'Não foi possível salvar a foto. Tente novamente.',
              );
              this.salvandoPerfil.set(false);
            },
          });
        };

        imagem.onerror = () => {
          this.mensagem.set('Não foi possível carregar a imagem.');
        };

        imagem.src = resultado;

      }

    };

    leitor.onerror = () => {
      this.mensagem.set('Não foi possível ler o arquivo selecionado.');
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