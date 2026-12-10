import { TestBed } from '@angular/core/testing';
import { BibliotecaService } from './biblioteca';
import { AuthSessionService } from './auth-session.service';

describe('BibliotecaService', () => {
  let service: BibliotecaService;
  let authSession: AuthSessionService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        BibliotecaService,
        AuthSessionService
      ]
    });

    service = TestBed.inject(BibliotecaService);
    authSession = TestBed.inject(AuthSessionService);
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve retornar uma lista vazia quando não houver usuário logado', () => {
    expect(service.getJogos()).toEqual([]);
  });

  it('deve adicionar um jogo à biblioteca', () => {
    const jogo = {
      id: '1',
      nome: 'GTA V',
      preco: 99.90
    };

    const loginSucesso = authSession.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(loginSucesso).toBe(true);

    service.adicionarJogo(jogo);

    expect(service.getJogos()).toEqual([jogo]);
  });

  it('deve verificar se um jogo pertence à biblioteca', () => {
    const jogo = {
      id: '1',
      nome: 'GTA V',
      preco: 99.90
    };

    const loginSucesso = authSession.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(loginSucesso).toBe(true);

    service.adicionarJogo(jogo);

    expect(service.possuiJogo('1')).toBe(true);
    expect(service.possuiJogo('2')).toBe(false);
  });

  it('não deve adicionar o mesmo jogo duas vezes', () => {
    const jogo = {
      id: '1',
      nome: 'GTA V',
      preco: 99.90
    };

    const loginSucesso = authSession.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(loginSucesso).toBe(true);

    service.adicionarJogo(jogo);
    service.adicionarJogo(jogo);

    expect(service.getJogos().length).toBe(1);
  });

  it('deve remover um jogo da biblioteca', () => {
    const jogo = {
      id: '1',
      nome: 'GTA V',
      preco: 99.90
    };

    const loginSucesso = authSession.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(loginSucesso).toBe(true);

    service.adicionarJogo(jogo);

    expect(service.possuiJogo('1')).toBe(true);

    service.removerJogo('1');

    expect(service.possuiJogo('1')).toBe(false);
    expect(service.getJogos()).toEqual([]);
  });

  it('não deve remover um jogo quando não houver usuário logado', () => {
    service.removerJogo('1');

    expect(service.getJogos()).toEqual([]);
  });
});