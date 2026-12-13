import { Routes } from '@angular/router';

import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';
import { Biblioteca } from './pages/biblioteca/biblioteca';


export const routes: Routes = [

  // =========================================================
  // LOGIN
  // =========================================================

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then((m) => m.Login),
  },

  // =========================================================
  // PRODUTOS
  // =========================================================

  {
    path: 'produtos',
    loadComponent: () =>
      import('./features/produtos/lista-produtos/lista-produtos')
        .then((m) => m.ListaProdutos),
  },

  {
    path: 'produtos/:nome',
    loadComponent: () =>
      import('./features/produtos/produto-detalhes/produto-detalhes')
        .then((m) => m.ProdutoDetalhes),
  },


  // =========================================================
  // ÁREA ADMINISTRATIVA
  // =========================================================

  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin/admin')
        .then((m) => m.Admin),
  },


  // =========================================================
  // PERFIL
  // =========================================================

  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/perfil/perfil')
        .then((m) => m.Perfil),
  },

  {
    path: 'amigos',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/amigos/amigos')
        .then((m) => m.Amigos),
  },


  // =========================================================
  // CARRINHO
  // =========================================================

  {
    path: 'carrinho',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/carrinho/carrinho/carrinho')
        .then((m) => m.Carrinho),
  },


  // =========================================================
  // CHECKOUT
  // =========================================================

  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/checkout/checkout/checkout')
        .then((m) => m.Checkout),
  },
 {
    path: 'biblioteca',
    component: Biblioteca
  },

  // =========================================================
  // ROTA NÃO ENCONTRADA
  // =========================================================

  {
    path: '**',
    redirectTo: 'login',
  },

];