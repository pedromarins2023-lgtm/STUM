import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { Admin } from './admin';

import {
  ProdutosService,
  Produto
} from '../../../core/services/produtos.service';

import { AuthSessionService } from '../../../core/services/auth-session.service';

describe('Admin', () => {

  let component: Admin;
  let fixture: ComponentFixture<Admin>;

  const produtosMock: Produto[] = [
    {
      nome: 'GTA V',
      preco: 99.90,
      imagem: '/assets/gta-v.jpg',
      descricao: 'Jogo de ação e aventura',
      trailerUrl: ''
    },
    {
      nome: 'Minecraft',
      preco: 89.90,
      imagem: '/assets/minecraft.jpg',
      descricao: 'Jogo de construção',
      trailerUrl: ''
    },
    {
      nome: 'Cyberpunk 2077',
      preco: 149.90,
      imagem: '/assets/cyberpunk.jpg',
      descricao: 'RPG futurista',
      trailerUrl: ''
    }
  ];

  const produtosServiceMock = {
    produtos: vi.fn(() => produtosMock),
    alterarPreco: vi.fn()
  };

 const authSessionMock = {
  isAuthenticated: vi.fn(() => true),
  isAdmin: vi.fn(() => true),
  userEmail: vi.fn(() => 'admin@stum.local'),
  userName: vi.fn(() => 'Administrador'),
  fotoPerfil: vi.fn(() => '')
};

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [Admin],

      providers: [
        provideRouter([]),

        {
          provide: ProdutosService,
          useValue: produtosServiceMock
        },

        {
          provide: AuthSessionService,
          useValue: authSessionMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Admin);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve retornar todos os produtos quando a busca estiver vazia', () => {
    component.busca.set('');

    expect(component.produtosFiltrados())
      .toEqual(produtosMock);
  });

  it('deve ignorar espaços quando a busca estiver vazia', () => {
    component.busca.set('   ');

    expect(component.produtosFiltrados())
      .toEqual(produtosMock);
  });

  it('deve filtrar produtos pelo nome', () => {
    component.busca.set('GTA');

    expect(component.produtosFiltrados())
      .toEqual([produtosMock[0]]);
  });

  it('deve fazer a busca sem diferenciar maiúsculas e minúsculas', () => {
    component.busca.set('minecraft');

    expect(component.produtosFiltrados())
      .toEqual([produtosMock[1]]);
  });

  it('deve retornar uma lista vazia quando nenhum produto for encontrado', () => {
    component.busca.set('jogo inexistente');

    expect(component.produtosFiltrados())
      .toEqual([]);
  });

  it('deve calcular a quantidade de jogos', () => {
    expect(component.quantidadeJogos())
      .toBe(3);
  });

  it('deve calcular o preço médio dos jogos', () => {
    const esperado =
      (99.90 + 89.90 + 149.90) / 3;

    expect(component.precoMedio())
      .toBeCloseTo(esperado);
  });

  it('deve retornar preço médio zero quando não houver produtos', () => {

    produtosServiceMock.produtos.mockReturnValueOnce([]);

    const novoFixture =
      TestBed.createComponent(Admin);

    const novoComponent =
      novoFixture.componentInstance;

    expect(novoComponent.precoMedio())
      .toBe(0);
  });

  it('deve iniciar a edição do preço de um produto', () => {

    const produto = produtosMock[0];

    component.editarPreco(produto);

    expect(component.jogoEditando())
      .toBe('GTA V');

    expect(component.novoPreco())
      .toBe(99.90);

    expect(component.mensagem())
      .toBe('');

    expect(component.tipoMensagem())
      .toBe('');
  });

  it('deve cancelar a edição', () => {

    component.jogoEditando.set('GTA V');
    component.novoPreco.set(150);

    component.cancelarEdicao();

    expect(component.jogoEditando())
      .toBeNull();

    expect(component.novoPreco())
      .toBeNull();
  });

  it('deve atualizar o preço através do evento do input', () => {

    const input =
      document.createElement('input');

    input.value = '199.99';

    const event = {
      target: input
    } as unknown as Event;

    component.atualizarPreco(event);

    expect(component.novoPreco())
      .toBe(199.99);
  });

  it('deve mostrar erro quando o preço for nulo', () => {

    component.novoPreco.set(null);

    component.salvarPreco(produtosMock[0]);

    expect(component.mensagem())
      .toBe('Informe um preço válido.');

    expect(component.tipoMensagem())
      .toBe('erro');

    expect(produtosServiceMock.alterarPreco)
      .not.toHaveBeenCalled();
  });

  it('deve mostrar erro quando o preço for NaN', () => {

    component.novoPreco.set(NaN);

    component.salvarPreco(produtosMock[0]);

    expect(component.mensagem())
      .toBe('Informe um preço válido.');

    expect(component.tipoMensagem())
      .toBe('erro');
  });

  it('deve mostrar erro quando o preço for negativo', () => {

    component.novoPreco.set(-10);

    component.salvarPreco(produtosMock[0]);

    expect(component.mensagem())
      .toBe('Informe um preço válido.');

    expect(component.tipoMensagem())
      .toBe('erro');
  });

  it('deve salvar um preço válido', () => {

    const produto = produtosMock[0];

    component.novoPreco.set(199.90);

    component.salvarPreco(produto);

    expect(produtosServiceMock.alterarPreco)
      .toHaveBeenCalledWith(
        'GTA V',
        199.90
      );

    expect(component.mensagem())
      .toBe(
        'Preço de GTA V atualizado com sucesso!'
      );

    expect(component.tipoMensagem())
      .toBe('sucesso');

    expect(component.jogoEditando())
      .toBeNull();

    expect(component.novoPreco())
      .toBeNull();
  });

  it('deve arredondar o preço para duas casas decimais', () => {

    const produto = produtosMock[1];

    component.novoPreco.set(123.456);

    component.salvarPreco(produto);

    expect(produtosServiceMock.alterarPreco)
      .toHaveBeenCalledWith(
        'Minecraft',
        123.46
      );
  });

  it('deve atualizar a busca através do evento do input', () => {

    const input =
      document.createElement('input');

    input.value = 'Cyberpunk';

    const event = {
      target: input
    } as unknown as Event;

    component.atualizarBusca(event);

    expect(component.busca())
      .toBe('Cyberpunk');
  });

  it('deve limpar a busca', () => {

    component.busca.set('GTA');

    component.limparBusca();

    expect(component.busca())
      .toBe('');
  });

  it('deve limpar a mensagem', () => {

    component.mensagem.set('Mensagem de teste');
    component.tipoMensagem.set('erro');

    component.limparMensagem();

    expect(component.mensagem())
      .toBe('');

    expect(component.tipoMensagem())
      .toBe('');
  });

  it('deve formatar o preço em reais', () => {

    expect(component.formatarPreco(99.90))
      .toContain('99,90');
  });

  it('deve disponibilizar a quantidade inicial de usuários', () => {

    expect(component.quantidadeUsuarios())
      .toBe(1);
  });

});