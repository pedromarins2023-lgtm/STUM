import { Injectable, inject } from '@angular/core';

import { AuthSessionService } from './auth-session.service';


@Injectable({
  providedIn: 'root'
})
export class BibliotecaService {


  // =========================================================
  // AUTENTICAÇÃO
  // =========================================================

  private readonly authSession =
    inject(AuthSessionService);


  // =========================================================
  // CHAVE BASE DA BIBLIOTECA
  // =========================================================

  private readonly chaveBase =
    'stum_biblioteca';


  // =========================================================
  // RETORNA A CHAVE DA BIBLIOTECA DO USUÁRIO ATUAL
  // =========================================================

  private getChaveUsuario(): string | null {

    const usuario =
      this.authSession.user();


    if (!usuario) {

      return null;

    }


    return `${this.chaveBase}_${usuario.id}`;

  }


  // =========================================================
  // BUSCAR JOGOS DA BIBLIOTECA
  // =========================================================

  getJogos(): any[] {

    const chave =
      this.getChaveUsuario();


    // Se não houver usuário logado,
    // não retorna nenhuma biblioteca.

    if (!chave) {

      return [];

    }


    const jogos =
      localStorage.getItem(chave);


    if (!jogos) {

      return [];

    }


    try {

      const biblioteca =
        JSON.parse(jogos);


      return Array.isArray(biblioteca)
        ? biblioteca
        : [];

    } catch {

      return [];

    }

  }


  // =========================================================
  // ADICIONAR JOGO
  // =========================================================

  adicionarJogo(
    jogo: any
  ): void {

    const chave =
      this.getChaveUsuario();


    // Não permite adicionar jogo
    // sem usuário logado.

    if (!chave) {

      return;

    }


    const jogos =
      this.getJogos();


    // =====================================================
    // VERIFICA SE O USUÁRIO JÁ POSSUI O JOGO
    // =====================================================

    const jaPossui =
      jogos.some(
        item =>
          item.id === jogo.id
      );


    // =====================================================
    // EVITA DUPLICAÇÃO
    // =====================================================

    if (jaPossui) {

      return;

    }


    // =====================================================
    // ADICIONA O JOGO
    // =====================================================

    jogos.push(jogo);


    // =====================================================
    // SALVA NA BIBLIOTECA DO USUÁRIO
    // =====================================================

    localStorage.setItem(
      chave,
      JSON.stringify(jogos)
    );

  }


  // =========================================================
  // VERIFICAR SE POSSUI O JOGO
  // =========================================================

  possuiJogo(
    id: string
  ): boolean {

    const jogos =
      this.getJogos();


    return jogos.some(
      jogo =>
        jogo.id === id
    );

  }


  // =========================================================
  // REMOVER JOGO
  // =========================================================

  removerJogo(
    id: string
  ): void {

    const chave =
      this.getChaveUsuario();


    if (!chave) {

      return;

    }


    const jogos =
      this.getJogos();


    const novosJogos =
      jogos.filter(
        jogo =>
          jogo.id !== id
      );


    localStorage.setItem(
      chave,
      JSON.stringify(novosJogos)
    );

  }

}