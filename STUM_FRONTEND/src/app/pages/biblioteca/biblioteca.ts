import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { BibliotecaService } from '../../core/services/biblioteca';
import type { JogoBiblioteca } from '../../core/services/biblioteca';

import { Header } from '../../shared/layout/header/header';
import { Footer } from '../../shared/footer/footer';


@Component({
  selector: 'app-biblioteca',

  imports: [
    CommonModule,
    RouterModule,
    Header,
    Footer
  ],

  templateUrl: './biblioteca.html',

  styleUrl: './biblioteca.css'
})


export class Biblioteca implements OnInit {

  jogos = signal<JogoBiblioteca[]>([]);
  carregando = signal(true);
  erro = signal<string | null>(null);


  constructor(
    private bibliotecaService: BibliotecaService
  ) {}


  ngOnInit(): void {
    this.bibliotecaService.listar().subscribe({
      next: (jogos) => {
        this.jogos.set(jogos);
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        this.erro.set(
          error instanceof HttpErrorResponse && error.status === 401
            ? 'Sua sessão expirou. Entre novamente para acessar sua biblioteca.'
            : 'A biblioteca não respondeu. Verifique o backend e a conexão com o banco de dados.',
        );
        this.carregando.set(false);
      },
    });
  }

}