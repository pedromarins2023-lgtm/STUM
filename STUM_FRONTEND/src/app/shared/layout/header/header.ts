import {
  Component,
  HostListener,
  inject
} from '@angular/core';
import type { OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  MatToolbarModule
} from '@angular/material/toolbar';

import {
  MatButtonModule
} from '@angular/material/button';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  CarrinhoService
} from '../../../core/services/carrinho.service';

import {
  AuthSessionService
} from '../../../core/services/auth-session.service';
import { obterIniciais } from '../../../core/utils/iniciais-nome';
import { NotificacoesService } from '../../../core/services/notificacoes.service';


@Component({
  selector: 'app-header',

  standalone: true,

  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: './header.html',

  styleUrls: ['./header.css'],
})


export class Header implements OnInit {

  // =========================================================
  // CARRINHO
  // =========================================================

  private readonly carrinhoService =
    inject(CarrinhoService);

  quantidade =
    this.carrinhoService.quantidade;


  // =========================================================
  // AUTENTICAÇÃO
  // =========================================================

  readonly authSession =
    inject(AuthSessionService);

  readonly notificacoes =
    inject(NotificacoesService);

  readonly extrairIniciais = obterIniciais;

  ngOnInit(): void {
    this.notificacoes.iniciarAtualizacao();
  }


  // =========================================================
  // CONTROLE DO HEADER
  // =========================================================

  mostrarHeader = true;

  mostrarBotaoTopo = false;

  menuAberto = false;

  private ultimaPosicao = 0;


  // =========================================================
  // CONTROLE DE ROLAGEM
  // =========================================================

  @HostListener('window:scroll', [])
  aoRolar() {

    const posicaoAtual =
      window.scrollY;

    const alturaJanela =
      window.innerHeight;

    const alturaDocumento =
      document.documentElement.scrollHeight;

    const toleranciaFim = 2;


    const chegouAoFim =
      posicaoAtual + alturaJanela >=
      alturaDocumento - toleranciaFim;


    // =======================================================
    // BOTÃO DE VOLTAR AO TOPO
    // =======================================================

    this.mostrarBotaoTopo =
      chegouAoFim;


    // =======================================================
    // SE ESTIVER NO TOPO
    // =======================================================

    if (posicaoAtual <= 50) {

      this.mostrarHeader = true;

    }


    // =======================================================
    // ROLANDO PARA BAIXO
    // =======================================================

    else if (
      posicaoAtual > this.ultimaPosicao
    ) {

      this.mostrarHeader = false;

    }


    // =======================================================
    // ROLANDO PARA CIMA
    // =======================================================

    else {

      this.mostrarHeader = true;

    }


    this.ultimaPosicao =
      posicaoAtual;

  }


  // =========================================================
  // VOLTAR AO TOPO
  // =========================================================

  voltarAoTopo(): void {

    window.scrollTo({

      top: 0,

      behavior: 'smooth'

    });

  }


  // =========================================================
  // ABRIR / FECHAR MENU
  // =========================================================

  alternarMenu(): void {

    this.menuAberto =
      !this.menuAberto;

  }


  // =========================================================
  // FECHAR MENU
  // =========================================================

  fecharMenu(): void {

    this.menuAberto = false;

  }


  // =========================================================
  // REDIMENSIONAMENTO DA TELA
  // =========================================================

  @HostListener('window:resize')
  aoRedimensionar(): void {

    if (
      window.innerWidth > 900
    ) {

      this.menuAberto = false;

    }

  }

}