import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { Carrinho } from './carrinho';
import {
  CarrinhoService,
  CarrinhoItem
} from '../../../core/services/carrinho.service';

describe('Carrinho - Mock/Stub', () => {

  const itensMock: CarrinhoItem[] = [
    {
      id: '1',
      nome: 'GTA V',
      preco: 99.90,
      imagem: '/assets/gta-v.jpg',
      plataforma: 'PC',
      edicao: 'Standard',
      quantidade: 1
    },
    {
      id: '2',
      nome: 'Minecraft',
      preco: 79.90,
      imagem: '/assets/minecraft.jpg',
      plataforma: 'PC',
      edicao: 'Standard',
      quantidade: 2
    }
  ];

  function criarMock(total = 259.70, quantidade = 3) {
    return {
      itens: () => itensMock,
      quantidade: () => quantidade,
      subtotal: () => total,
      total: () => total,

      adicionar: vi.fn(),
      aumentarQuantidade: vi.fn(),
      diminuirQuantidade: vi.fn(),
      limpar: vi.fn(),
      remover: vi.fn()
    };
  }

  // =========================================================
  // RENDERIZAÇÃO
  // =========================================================

  it('deve mostrar os itens fornecidos pelo mock do CarrinhoService', async () => {

    const carrinhoMock = criarMock();

    await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    expect(screen.getByText('GTA V')).toBeTruthy();
    expect(screen.getByText('Minecraft')).toBeTruthy();
  });

  // =========================================================
  // QUANTIDADE
  // =========================================================

  it('deve retornar "1 item" quando houver apenas um item', async () => {

    const carrinhoMock = criarMock(99.90, 1);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    expect(resultado.fixture.componentInstance.quantidadeTexto())
      .toBe('1 item');
  });

  it('deve retornar "itens" quando houver mais de um item', async () => {

    const carrinhoMock = criarMock(259.70, 3);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    expect(resultado.fixture.componentInstance.quantidadeTexto())
      .toBe('3 itens');
  });

  // =========================================================
  // FRETE GRÁTIS
  // =========================================================

  it('deve retornar zero quando o total atingir 200 reais', async () => {

    const carrinhoMock = criarMock(200, 2);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    expect(resultado.fixture.componentInstance.faltamParaFreteGratis())
      .toBe(0);
  });

  it('deve calcular quanto falta para o frete grátis', async () => {

    const carrinhoMock = criarMock(150, 2);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    expect(resultado.fixture.componentInstance.faltamParaFreteGratis())
      .toBe(50);
  });

  // =========================================================
  // REMOVER
  // =========================================================

  it('deve marcar o item como removendo antes de removê-lo', async () => {

    vi.useFakeTimers();

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.remover('1');

    expect(component.removendoId).toBe('1');

    vi.advanceTimersByTime(260);

    expect(carrinhoMock.remover).toHaveBeenCalledWith('1');
    expect(component.removendoId).toBeNull();

    vi.useRealTimers();
  });

  // =========================================================
  // LIMPAR
  // =========================================================

  it('deve chamar o método limpar do CarrinhoService', async () => {

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    resultado.fixture.componentInstance.limpar();

    expect(carrinhoMock.limpar).toHaveBeenCalled();
  });

  // =========================================================
  // AUMENTAR QUANTIDADE
  // =========================================================

  it('deve chamar aumentarQuantidade do CarrinhoService', async () => {

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    resultado.fixture.componentInstance.aumentarQuantidade('1');

    expect(carrinhoMock.aumentarQuantidade)
      .toHaveBeenCalledWith('1');
  });

  // =========================================================
  // DIMINUIR QUANTIDADE
  // =========================================================

  it('deve chamar diminuirQuantidade do CarrinhoService', async () => {

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    resultado.fixture.componentInstance.diminuirQuantidade('2');

    expect(carrinhoMock.diminuirQuantidade)
      .toHaveBeenCalledWith('2');
  });

  // =========================================================
  // CUPOM VAZIO
  // =========================================================

  it('deve mostrar erro quando o cupom estiver vazio', async () => {

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.cupom = '';

    component.aplicarCupom();

    expect(component.cupomError)
      .toBe('Insira um código antes de aplicar.');

    expect(component.desconto).toBe(0);
  });

  // =========================================================
  // CUPOM INVÁLIDO
  // =========================================================

  it('deve mostrar erro quando o cupom for inválido', async () => {

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.cupom = 'INVALIDO';

    component.aplicarCupom();

    expect(component.cupomError)
      .toBe('Cupom inválido ou expirado.');

    expect(component.desconto).toBe(0);
  });

  // =========================================================
  // CUPOM STUM10
  // =========================================================

  it('deve aplicar o cupom STUM10', async () => {

    const carrinhoMock = criarMock(200, 2);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.cupom = 'stum10';

    component.aplicarCupom();

    expect(component.cupomError).toBe('');
    expect(component.desconto).toBe(20);
  });

  // =========================================================
  // CUPOM NEON15
  // =========================================================

  it('deve aplicar o cupom NEON15', async () => {

    const carrinhoMock = criarMock(200, 2);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.cupom = 'NEON15';

    component.aplicarCupom();

    expect(component.cupomError).toBe('');
    expect(component.desconto).toBe(30);
  });

  // =========================================================
  // CUPOM CYBER20
  // =========================================================

  it('deve aplicar o cupom CYBER20', async () => {

    const carrinhoMock = criarMock(200, 2);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.cupom = 'CYBER20';

    component.aplicarCupom();

    expect(component.cupomError).toBe('');
    expect(component.desconto).toBe(40);
  });

  // =========================================================
  // TOTAL COM DESCONTO
  // =========================================================

  it('deve calcular o total com desconto', async () => {

    const carrinhoMock = criarMock(200, 2);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.desconto = 40;

    expect(component.totalComDesconto).toBe(160);
  });

  it('não deve permitir total com desconto negativo', async () => {

    const carrinhoMock = criarMock(50, 1);

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    component.desconto = 100;

    expect(component.totalComDesconto).toBe(0);
  });

  // =========================================================
  // ITENS DA FILA
  // =========================================================

  it('deve retornar os itens atuais do carrinho em itensFila', async () => {

    const carrinhoMock = criarMock();

    const resultado = await render(Carrinho, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        }
      ]
    });

    const component = resultado.fixture.componentInstance;

    expect(component.itensFila).toEqual(itensMock);
  });

});