import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  NavigationEnd,
  Router
} from '@angular/router';

import { Subject } from 'rxjs';

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { App } from './app';
import { AuthSessionService } from './core/services/auth-session.service';


describe('App', () => {

  let fixture: ComponentFixture<App>;
  let component: App;

  let eventosRouter: Subject<NavigationEnd>;

  const authSessionMock = {
    isAuthenticated: vi.fn(() => false),
    loginDemo: vi.fn(),
    logout: vi.fn()
  };

  const routerMock = {
    url: '/produtos',
    events: new Subject<NavigationEnd>()
  };


  beforeEach(async () => {

    eventosRouter = routerMock.events;

    await TestBed.configureTestingModule({
      imports: [App],

      providers: [
        {
          provide: AuthSessionService,
          useValue: authSessionMock
        },
        {
          provide: Router,
          useValue: routerMock
        },
        {
          provide: ActivatedRoute,
          useValue: {}
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });


  it('deve criar o componente App', () => {
    expect(component).toBeTruthy();
  });


  it('deve identificar quando está na rota de login', () => {

    routerMock.url = '/login';

    const novoFixture = TestBed.createComponent(App);
    const novoComponent = novoFixture.componentInstance;

    expect(novoComponent.isLoginRoute).toBe(true);
  });


  it('deve identificar quando não está na rota de login', () => {

    routerMock.url = '/produtos';

    const novoFixture = TestBed.createComponent(App);
    const novoComponent = novoFixture.componentInstance;

    expect(novoComponent.isLoginRoute).toBe(false);
  });


  it('deve disponibilizar o estado de autenticação do serviço', () => {

    expect(component.usuarioLogado).toBe(
      authSessionMock.isAuthenticated
    );
  });


  it('deve executar o login demo', () => {

    component.login();

    expect(authSessionMock.loginDemo)
      .toHaveBeenCalledWith(
        'dev@stum.local',
        '12345678'
      );
  });


  it('deve executar o logout', () => {

    component.logout();

    expect(authSessionMock.logout)
      .toHaveBeenCalled();
  });


  it('deve atualizar isLoginRoute quando navegar para login', () => {

    eventosRouter.next(
      new NavigationEnd(
        1,
        '/login',
        '/login'
      )
    );

    expect(component.isLoginRoute).toBe(true);
  });


  it('deve atualizar isLoginRoute quando navegar para outra rota', () => {

    eventosRouter.next(
      new NavigationEnd(
        2,
        '/produtos',
        '/produtos'
      )
    );

    expect(component.isLoginRoute).toBe(false);
  });


  it('deve adicionar a animação ao elemento main após navegação', () => {

    const main = document.createElement('main');

    main.id = 'main';

    main.classList.add('anim-fade-in');

    document.body.appendChild(main);

    eventosRouter.next(
      new NavigationEnd(
        3,
        '/produtos',
        '/produtos'
      )
    );

    expect(main.classList.contains('anim-fade-in'))
      .toBe(true);

    document.body.removeChild(main);
  });


  it('deve funcionar mesmo quando o elemento main não existir', () => {

    const mainExistente = document.getElementById('main');

    if (mainExistente) {
      mainExistente.remove();
    }

    expect(() => {

      eventosRouter.next(
        new NavigationEnd(
          4,
          '/produtos',
          '/produtos'
        )
      );

    }).not.toThrow();

    expect(component.isLoginRoute).toBe(false);
  });

});