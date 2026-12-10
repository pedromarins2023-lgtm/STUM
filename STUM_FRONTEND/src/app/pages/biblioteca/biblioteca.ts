import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { BibliotecaService } from '../../core/services/biblioteca';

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

  jogos: any[] = [];


  constructor(
    private bibliotecaService: BibliotecaService
  ) {}


  ngOnInit(): void {

    this.jogos =
      this.bibliotecaService.getJogos();

  }

}