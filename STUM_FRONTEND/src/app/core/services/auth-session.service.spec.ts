import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from 'vitest';

import { AuthSessionService } from './auth-session.service';

const SESSION_KEY = 'stum.auth.session';
const FOTO_KEY = 'stum.foto.perfil';

describe('AuthSessionService', () => {

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('deve criar o serviço', () => {
    const service = new AuthSessionService();

    expect(service).toBeTruthy();
  });

  it('deve iniciar sem usuário autenticado', () => {
    const service = new AuthSessionService();

    expect(service.session()).toBeNull();
    expect(service.user()).toBeNull();
    expect(service.userName()).toBeNull();
    expect(service.userEmail()).toBeNull();
    expect(service.userType()).toBeNull();
    expect(service.fotoPerfil()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
  });

  it('deve realizar login de usuário válido', () => {
    const service = new AuthSessionService();

    const resultado = service.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(resultado).toBe(true);
    expect(service.userName()).toBe('Pedro');
    expect(service.userEmail()).toBe('pedro@stum.com');
    expect(service.userType()).toBe('usuario');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(service.fotoPerfil()).toBe('pedro.jpg');
  });

  it('deve normalizar o e-mail', () => {
    const service = new AuthSessionService();

    const resultado = service.loginDemo(
      '  PEDRO@STUM.COM  ',
      '12345678'
    );

    expect(resultado).toBe(true);
    expect(service.userEmail()).toBe('pedro@stum.com');
  });

  it('deve realizar login do Bruno', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'bruno@stum.com',
        '12345678'
      )
    ).toBe(true);

    expect(service.userName()).toBe('Bruno');
    expect(service.fotoPerfil()).toBe('bruno.jpg');
  });

  it('deve realizar login do Juan', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'juan@stum.com',
        '12345678'
      )
    ).toBe(true);

    expect(service.userName()).toBe('Juan');
    expect(service.fotoPerfil()).toBe('juan.jpg');
  });

  it('deve realizar login do Carlos', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'carlos@stum.com',
        '12345678'
      )
    ).toBe(true);

    expect(service.userName()).toBe('Carlos');
    expect(service.fotoPerfil()).toBe('carlos.jpg');
  });

  it('deve realizar login do Malcolm', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'malcolm@stum.com',
        '12345678'
      )
    ).toBe(true);

    expect(service.userName()).toBe('Malcolm');
    expect(service.fotoPerfil()).toBe('malcolm.jpg');
  });

  it('deve realizar login do Ian', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'ian@stum.com',
        '12345678'
      )
    ).toBe(true);

    expect(service.userName()).toBe('Ian');
    expect(service.fotoPerfil()).toBe('ian.jpg');
  });

  it('deve realizar login do administrador', () => {
    const service = new AuthSessionService();

    const resultado = service.loginDemo(
      'admin@stum.com',
      '12345678'
    );

    expect(resultado).toBe(true);
    expect(service.userName()).toBe('Administrador');
    expect(service.userEmail()).toBe('admin@stum.com');
    expect(service.userType()).toBe('admin');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.fotoPerfil()).toBe('adm.jpg');
  });

  it('deve recusar senha incorreta do administrador', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'admin@stum.com',
        'senha-errada'
      )
    ).toBe(false);

    expect(service.session()).toBeNull();
  });

  it('deve recusar e-mail inexistente', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'naoexiste@stum.com',
        '12345678'
      )
    ).toBe(false);

    expect(service.session()).toBeNull();
  });

  it('deve recusar senha incorreta de usuário', () => {
    const service = new AuthSessionService();

    expect(
      service.loginDemo(
        'pedro@stum.com',
        'senha-errada'
      )
    ).toBe(false);

    expect(service.session()).toBeNull();
  });

  it('deve salvar a sessão no sessionStorage', () => {
    const service = new AuthSessionService();

    service.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    const dados = sessionStorage.getItem(
      SESSION_KEY
    );

    expect(dados).toBeTruthy();
  });

  it('deve recuperar uma sessão válida', () => {
    const session = {
      user: {
        id: 'usuario-pedro',
        nome: 'Pedro',
        email: 'pedro@stum.com',
        tipo: 'usuario'
      },
      accessToken: null,
      expiresAt: Date.now() + 60000
    };

    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(session)
    );

    const service = new AuthSessionService();

    expect(service.userName()).toBe('Pedro');
    expect(service.userEmail()).toBe('pedro@stum.com');
    expect(service.userType()).toBe('usuario');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.fotoPerfil()).toBe('pedro.jpg');
  });

  it('deve remover sessão inválida', () => {
    const session = {
      user: {
        id: '',
        nome: 'Pedro',
        email: 'pedro@stum.com',
        tipo: 'usuario'
      },
      accessToken: null,
      expiresAt: Date.now() + 60000
    };

    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(session)
    );

    const service = new AuthSessionService();

    expect(service.session()).toBeNull();

    expect(
      sessionStorage.getItem(SESSION_KEY)
    ).toBeNull();
  });

  it('deve remover sessão expirada', () => {
    const session = {
      user: {
        id: 'usuario-pedro',
        nome: 'Pedro',
        email: 'pedro@stum.com',
        tipo: 'usuario'
      },
      accessToken: null,
      expiresAt: Date.now() - 1000
    };

    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(session)
    );

    const service = new AuthSessionService();

    expect(service.session()).toBeNull();

    expect(
      sessionStorage.getItem(SESSION_KEY)
    ).toBeNull();
  });

  it('deve tratar JSON inválido', () => {
    sessionStorage.setItem(
      SESSION_KEY,
      '{json-invalido'
    );

    const service = new AuthSessionService();

    expect(service.session()).toBeNull();

    expect(
      sessionStorage.getItem(SESSION_KEY)
    ).toBeNull();
  });

  it('deve usar foto personalizada', () => {
    localStorage.setItem(
      `${FOTO_KEY}_usuario-pedro`,
      'minha-foto.jpg'
    );

    const service = new AuthSessionService();

    service.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(service.fotoPerfil()).toBe(
      'minha-foto.jpg'
    );
  });

  it('deve atualizar a foto de perfil', () => {
    const service = new AuthSessionService();

    service.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    service.atualizarFotoPerfil(
      'nova-foto.jpg'
    );

    expect(service.fotoPerfil()).toBe(
      'nova-foto.jpg'
    );

    expect(
      localStorage.getItem(
        `${FOTO_KEY}_usuario-pedro`
      )
    ).toBe('nova-foto.jpg');
  });

  it('não deve atualizar foto sem sessão', () => {
    const service = new AuthSessionService();

    expect(() => {
      service.atualizarFotoPerfil(
        'foto.jpg'
      );
    }).not.toThrow();

    expect(service.fotoPerfil()).toBeNull();
  });

  it('deve atualizar o nome do usuário', () => {
    const service = new AuthSessionService();

    service.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    service.atualizarNome(
      '  Pedro Atualizado  '
    );

    expect(service.userName()).toBe(
      'Pedro Atualizado'
    );
  });

  it('não deve atualizar nome sem sessão', () => {
    const service = new AuthSessionService();

    expect(() => {
      service.atualizarNome(
        'Novo Nome'
      );
    }).not.toThrow();

    expect(service.userName()).toBeNull();
  });

  it('deve fazer logout', () => {
    const service = new AuthSessionService();

    service.loginDemo(
      'pedro@stum.com',
      '12345678'
    );

    expect(
      service.isAuthenticated()
    ).toBe(true);

    service.logout();

    expect(service.session()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);

    expect(
      sessionStorage.getItem(SESSION_KEY)
    ).toBeNull();
  });

  
  it('deve permitir logout sem sessão', () => {
    const service = new AuthSessionService();

    expect(() => {
      service.logout();
    }).not.toThrow();

    expect(service.session()).toBeNull();
  });

});