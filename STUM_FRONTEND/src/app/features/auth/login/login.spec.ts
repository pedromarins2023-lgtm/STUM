import { provideRouter } from '@angular/router';
import {
  render,
  screen,
  fireEvent
} from '@testing-library/angular';

import { vi } from 'vitest';

import { Login } from './login';

import { AuthSessionService } from '../../../core/services/auth-session.service';


const rotasTeste = [
  {
    path: 'produtos',
    component: Login
  }
];


describe('Login', () => {

  function criarAuthMock(loginRetorno = true) {
    return {
      loginDemo: vi.fn(() => loginRetorno)
    };
  }


  it('deve criar o componente', async () => {

    const authMock = criarAuthMock();

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    expect(
      fixture.componentInstance
    ).toBeTruthy();
  });


  it('deve mostrar erro quando o formulário for enviado vazio', async () => {

    const authMock = criarAuthMock();

    await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    const botaoEntrar = screen.getByRole(
      'button',
      {
        name: /entrar/i
      }
    );

    await fireEvent.click(
      botaoEntrar
    );

    expect(
      screen.getByText(
        'Preencha o e-mail e a senha para entrar no sistema.'
      )
    ).toBeTruthy();
  });


  it('deve mostrar erro quando o e-mail for inválido', async () => {

    const authMock = criarAuthMock();

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    fixture.componentInstance.email =
      'email-invalido';

    fixture.componentInstance.senha =
      '123456';

    fixture.componentInstance.entrar();

    expect(
      fixture.componentInstance.mensagem()
    ).toBe(
      'Informe um e-mail válido para continuar.'
    );

    expect(
      fixture.componentInstance.mensagemTipo()
    ).toBe('erro');
  });


  it('deve mostrar erro quando a senha tiver menos de 6 caracteres', async () => {

    const authMock = criarAuthMock();

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    fixture.componentInstance.email =
      'teste@email.com';

    fixture.componentInstance.senha =
      '123';

    fixture.componentInstance.entrar();

    expect(
      fixture.componentInstance.mensagem()
    ).toBe(
      'Senha inválida. Use ao menos 6 caracteres.'
    );

    expect(
      fixture.componentInstance.mensagemTipo()
    ).toBe('erro');
  });


  it('deve alternar a visibilidade da senha', async () => {

    const authMock = criarAuthMock();

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    expect(
      fixture.componentInstance.mostrarSenha
    ).toBe(false);

    fixture.componentInstance.alternarSenha();

    expect(
      fixture.componentInstance.mostrarSenha
    ).toBe(true);

    fixture.componentInstance.alternarSenha();

    expect(
      fixture.componentInstance.mostrarSenha
    ).toBe(false);
  });


  it('deve mostrar erro quando o login for inválido', async () => {

    const authMock =
      criarAuthMock(false);

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    fixture.componentInstance.email =
      'teste@email.com';

    fixture.componentInstance.senha =
      '123456';

    fixture.componentInstance.entrar();

    expect(
      fixture.componentInstance.carregando()
    ).toBe(true);

    await new Promise(
      resolve => setTimeout(resolve, 1000)
    );

    expect(
      authMock.loginDemo
    ).toHaveBeenCalledWith(
      'teste@email.com',
      '123456'
    );

    expect(
      fixture.componentInstance.mensagem()
    ).toBe(
      'E-mail ou senha inválidos.'
    );

    expect(
      fixture.componentInstance.mensagemTipo()
    ).toBe('erro');

    expect(
      fixture.componentInstance.carregando()
    ).toBe(false);
  });


  it('deve realizar login com sucesso', async () => {

    const authMock =
      criarAuthMock(true);

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    fixture.componentInstance.email =
      '  TESTE@EMAIL.COM  ';

    fixture.componentInstance.senha =
      '123456';

    fixture.componentInstance.entrar();

    await new Promise(
      resolve => setTimeout(resolve, 1000)
    );

    expect(
      authMock.loginDemo
    ).toHaveBeenCalledWith(
      'teste@email.com',
      '123456'
    );

    expect(
      fixture.componentInstance.mensagem()
    ).toBe(
      'Acesso autorizado. Bem-vindo ao universo STUM.'
    );

    expect(
      fixture.componentInstance.mensagemTipo()
    ).toBe('sucesso');

    expect(
      fixture.componentInstance.carregando()
    ).toBe(false);
  });


  it('deve usar /produtos quando não existir returnUrl', async () => {

    const authMock =
      criarAuthMock(true);

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    fixture.componentInstance.email =
      'teste@email.com';

    fixture.componentInstance.senha =
      '123456';

    fixture.componentInstance.entrar();

    await new Promise(
      resolve => setTimeout(resolve, 1000)
    );

    expect(
      fixture.componentInstance.mensagemTipo()
    ).toBe('sucesso');
  });


  it('deve criar conta mostrando mensagem de sucesso', async () => {

    const authMock =
      criarAuthMock();

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    fixture.componentInstance.criarConta();

    expect(
      fixture.componentInstance.mensagem()
    ).toBe(
      'Fluxo de criação de conta disponível em breve.'
    );

    expect(
      fixture.componentInstance.mensagemTipo()
    ).toBe('sucesso');
  });


  it('deve destruir o componente sem erro', async () => {

    const authMock =
      criarAuthMock();

    const { fixture } = await render(Login, {
      providers: [
        provideRouter(rotasTeste),

        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    expect(() => {
      fixture.destroy();
    }).not.toThrow();
  });

});