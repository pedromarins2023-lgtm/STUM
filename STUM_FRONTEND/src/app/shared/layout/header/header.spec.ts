import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // =========================================================
  // MENU
  // =========================================================

  it('deve abrir e fechar o menu ao alternarMenu', () => {
    expect(component.menuAberto).toBe(false);

    component.alternarMenu();

    expect(component.menuAberto).toBe(true);

    component.alternarMenu();

    expect(component.menuAberto).toBe(false);
  });

  it('deve fechar o menu com fecharMenu', () => {
    component.menuAberto = true;

    component.fecharMenu();

    expect(component.menuAberto).toBe(false);
  });

  // =========================================================
  // BOTÃO VOLTAR AO TOPO
  // =========================================================

  it('deve voltar ao topo da página', () => {
    const scrollToSpy = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => {});

    component.voltarAoTopo();

    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    });

    scrollToSpy.mockRestore();
  });

  // =========================================================
  // ROLAGEM
  // =========================================================

  it('deve mostrar o header quando estiver no topo', () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 0,
    });

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });

    component.mostrarHeader = false;

    component.aoRolar();

    expect(component.mostrarHeader).toBe(true);
    expect(component.mostrarBotaoTopo).toBe(false);
  });

  it('deve esconder o header ao rolar para baixo', () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 300,
    });

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });

    component.mostrarHeader = true;

    component.aoRolar();

    expect(component.mostrarHeader).toBe(false);
  });

  it('deve mostrar o header ao rolar para cima', () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 200,
    });

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });

    component.mostrarHeader = false;

    // Simula uma posição anterior maior que a atual
    component.aoRolar();

    expect(component.mostrarHeader).toBe(false);

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 100,
    });

    component.aoRolar();

    expect(component.mostrarHeader).toBe(true);
  });

  it('deve mostrar o botão de voltar ao topo quando chegar ao fim da página', () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 1200,
    });

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });

    component.aoRolar();

    expect(component.mostrarBotaoTopo).toBe(true);
  });

  it('deve ocultar o botão de voltar ao topo quando não estiver no fim', () => {
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 300,
    });

    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });

    component.aoRolar();

    expect(component.mostrarBotaoTopo).toBe(false);
  });

  // =========================================================
  // REDIMENSIONAMENTO
  // =========================================================

  it('deve fechar o menu quando a tela for maior que 900px', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1200,
    });

    component.menuAberto = true;

    component.aoRedimensionar();

    expect(component.menuAberto).toBe(false);
  });

  it('não deve fechar o menu quando a tela tiver 900px ou menos', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 900,
    });

    component.menuAberto = true;

    component.aoRedimensionar();

    expect(component.menuAberto).toBe(true);
  });
});