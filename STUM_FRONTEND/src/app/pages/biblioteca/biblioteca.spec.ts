import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';

import { Biblioteca } from './biblioteca';
import { BibliotecaService } from '../../core/services/biblioteca';

describe('Biblioteca', () => {
  let component: Biblioteca;
  let fixture: ComponentFixture<Biblioteca>;

  const bibliotecaServiceMock = {
    listar: vi.fn(() => of([
      {
        nome: 'GTA V',
        imagem: 'gta-v.jpg'
      },
      {
        nome: 'Minecraft',
        imagem: 'minecraft.jpg'
      }
    ]))
  };

  beforeEach(async () => {
    bibliotecaServiceMock.listar.mockReset().mockReturnValue(of([
      {
        nome: 'GTA V',
        imagem: 'gta-v.jpg'
      },
      {
        nome: 'Minecraft',
        imagem: 'minecraft.jpg'
      }
    ]));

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
    expect(component.jogos()).toEqual([]);
  });

  it('deve carregar a biblioteca no ngOnInit', () => {
    component.ngOnInit();

    expect(bibliotecaServiceMock.listar).toHaveBeenCalled();
  });

  it('deve carregar os jogos da biblioteca no ngOnInit', () => {
    component.ngOnInit();

    expect(component.jogos()).toEqual([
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

    expect(component.jogos().length).toBe(2);
  });

  it('deve armazenar o primeiro jogo corretamente', () => {
    component.ngOnInit();

    expect(component.jogos()[0].nome).toBe('GTA V');
  });

  it('deve armazenar o segundo jogo corretamente', () => {
    component.ngOnInit();

    expect(component.jogos()[1].nome).toBe('Minecraft');
  });

  it('deve aceitar uma biblioteca vazia', () => {
    const serviceVazio = {
      listar: () => of([])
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

    expect(novoComponent.jogos()).toEqual([]);
    expect(novoComponent.jogos().length).toBe(0);
  });

  it('deve encerrar o carregamento e avisar quando a sessão expirou', () => {
    bibliotecaServiceMock.listar.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401 })),
    );

    component.ngOnInit();

    expect(component.carregando()).toBe(false);
    expect(component.erro()).toContain('Sua sessão expirou');
  });

  it('atualiza a tela quando a resposta da biblioteca chega', async () => {
    const resposta = new Subject<
      Array<{ nome: string; imagem: string }>
    >();
    bibliotecaServiceMock.listar.mockReturnValue(resposta);

    fixture.autoDetectChanges();
    expect(component.carregando()).toBe(true);

    resposta.next([
      { nome: 'GTA V', imagem: 'gta-v.jpg' },
    ]);
    await fixture.whenStable();

    expect(component.carregando()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('GTA V');
  });
});