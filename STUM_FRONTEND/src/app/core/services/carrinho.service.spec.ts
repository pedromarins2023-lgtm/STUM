import { TestBed } from '@angular/core/testing';
import {
  CarrinhoItem,
  CarrinhoService
} from './carrinho.service';

describe('CarrinhoService', () => {
  let service: CarrinhoService;

  const jogo: CarrinhoItem = {
    id: '1',
    nome: 'GTA V',
    preco: 100,
    imagem: '/gta-v.jpg',
    plataforma: 'PC',
    edicao: 'Standard',
    quantidade: 1
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CarrinhoService]
    });

    service = TestBed.inject(CarrinhoService);
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve iniciar com o carrinho vazio', () => {
    expect(service.itens()).toEqual([]);
    expect(service.quantidade()).toBe(0);
    expect(service.subtotal()).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('deve adicionar um produto ao carrinho', () => {
    service.adicionar(jogo);

    expect(service.itens().length).toBe(1);
    expect(service.itens()[0]).toEqual(jogo);
  });

  it('deve usar valores padrão quando alguns dados não forem informados', () => {
    service.adicionar({
      id: 'bbbbbbbbbbbbbbbbbbbbbbbb',
      nome: 'Minecraft',
      preco: 80
    });

    const item = service.itens()[0];

    expect(item.id).toBe('bbbbbbbbbbbbbbbbbbbbbbbb');
    expect(item.imagem).toBe('/assets/placeholder-game-cover.png');
    expect(item.plataforma).toBe('PC');
    expect(item.edicao).toBe('Standard');
    expect(item.quantidade).toBe(1);
  });

  it('deve aumentar a quantidade ao adicionar o mesmo produto', () => {
    service.adicionar(jogo);
    service.adicionar(jogo);

    expect(service.itens().length).toBe(1);
    expect(service.itens()[0].quantidade).toBe(2);
  });

  it('deve calcular a quantidade total de itens', () => {
    service.adicionar(jogo);

    service.adicionar({
      id: '2',
      nome: 'Minecraft',
      preco: 50,
      quantidade: 2
    });

    expect(service.quantidade()).toBe(3);
  });

  it('deve calcular o subtotal e o total', () => {
    service.adicionar({
      id: '1',
      nome: 'GTA V',
      preco: 100,
      quantidade: 2
    });

    service.adicionar({
      id: '2',
      nome: 'Minecraft',
      preco: 50,
      quantidade: 1
    });

    expect(service.subtotal()).toBe(250);
    expect(service.total()).toBe(250);
  });

  it('deve aumentar a quantidade de um produto', () => {
    service.adicionar(jogo);

    service.aumentarQuantidade('1');

    expect(service.itens()[0].quantidade).toBe(2);
  });

  it('não deve alterar produtos com outro id ao aumentar quantidade', () => {
    service.adicionar(jogo);

    service.aumentarQuantidade('999');

    expect(service.itens()[0].quantidade).toBe(1);
  });

  it('deve diminuir a quantidade de um produto', () => {
    service.adicionar({
      ...jogo,
      quantidade: 2
    });

    service.diminuirQuantidade('1');

    expect(service.itens()[0].quantidade).toBe(1);
  });

  it('não deve diminuir abaixo de 1', () => {
    service.adicionar(jogo);

    service.diminuirQuantidade('1');

    expect(service.itens()[0].quantidade).toBe(1);
  });

  it('não deve alterar produtos com outro id ao diminuir quantidade', () => {
    service.adicionar(jogo);

    service.diminuirQuantidade('999');

    expect(service.itens()[0].quantidade).toBe(1);
  });

  it('deve remover um produto pelo id', () => {
    service.adicionar(jogo);

    service.remover('1');

    expect(service.itens()).toEqual([]);
  });

  it('não deve remover nada quando o id não existir', () => {
    service.adicionar(jogo);

    service.remover('999');

    expect(service.itens().length).toBe(1);
  });

  it('deve limpar todo o carrinho', () => {
    service.adicionar(jogo);

    service.adicionar({
      id: '2',
      nome: 'Minecraft',
      preco: 50
    });

    service.limpar();

    expect(service.itens()).toEqual([]);
    expect(service.quantidade()).toBe(0);
    expect(service.subtotal()).toBe(0);
    expect(service.total()).toBe(0);
  });
});