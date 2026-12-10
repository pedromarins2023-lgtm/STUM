import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Biblioteca } from './biblioteca';
import { BibliotecaService } from '../../core/services/biblioteca';

describe('Biblioteca', () => {
  let component: Biblioteca;
  let fixture: ComponentFixture<Biblioteca>;

  const bibliotecaServiceMock = {
    getJogos: () => [
      {
        nome: 'GTA V',
        imagem: 'gta-v.jpg'
      },
      {
        nome: 'Minecraft',
        imagem: 'minecraft.jpg'
      }
    ]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Biblioteca],
      providers: [
        provideRouter([]),
        {
          provide: BibliotecaService,
          useValue: bibliotecaServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Biblioteca);
    component = fixture.componentInstance;
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve iniciar com jogos vazio antes do ngOnInit', () => {
    expect(component.jogos).toEqual([]);
  });

  it('deve chamar getJogos no ngOnInit', () => {
    const spy = vi.spyOn(bibliotecaServiceMock, 'getJogos');

    component.ngOnInit();

    expect(spy).toHaveBeenCalled();
  });

  it('deve carregar os jogos da biblioteca no ngOnInit', () => {
    component.ngOnInit();

    expect(component.jogos).toEqual([
      {
        nome: 'GTA V',
        imagem: 'gta-v.jpg'
      },
      {
        nome: 'Minecraft',
        imagem: 'minecraft.jpg'
      }
    ]);
  });

  it('deve armazenar a quantidade correta de jogos', () => {
    component.ngOnInit();

    expect(component.jogos.length).toBe(2);
  });

  it('deve armazenar o primeiro jogo corretamente', () => {
    component.ngOnInit();

    expect(component.jogos[0].nome).toBe('GTA V');
  });

  it('deve armazenar o segundo jogo corretamente', () => {
    component.ngOnInit();

    expect(component.jogos[1].nome).toBe('Minecraft');
  });

  it('deve aceitar uma biblioteca vazia', () => {
    const serviceVazio = {
      getJogos: () => []
    };

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      imports: [Biblioteca],
      providers: [
        provideRouter([]),
        {
          provide: BibliotecaService,
          useValue: serviceVazio
        }
      ]
    });

    const novoFixture = TestBed.createComponent(Biblioteca);
    const novoComponent = novoFixture.componentInstance;

    novoComponent.ngOnInit();

    expect(novoComponent.jogos).toEqual([]);
    expect(novoComponent.jogos.length).toBe(0);
  });
});