import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { AuthSessionService } from '../../core/services/auth-session.service';
import { BibliotecaService } from '../../core/services/biblioteca';
import { Perfil } from './perfil';

describe('Perfil password change', () => {
  let authMock: {
    user: ReturnType<typeof signal>;
    userName: () => string;
    userEmail: () => string;
    fotoPerfil: () => string;
    atualizarNome: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
    alterarSenha: ReturnType<typeof vi.fn>;
  };
  let perfil: Perfil;

  beforeEach(() => {
    authMock = {
      user: signal({
        id: 'user-1',
        nome: 'Ana',
        email: 'ana@example.com',
        tipo: 'usuario',
      }),
      userName: () => 'Ana',
      userEmail: () => 'ana@example.com',
      fotoPerfil: () => 'perfil.png',
      atualizarNome: vi.fn(),
      logout: vi.fn(),
      alterarSenha: vi.fn(() =>
        of({ message: 'Senha alterada com sucesso.' }),
      ),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthSessionService, useValue: authMock },
        { provide: BibliotecaService, useValue: { listar: () => of([]) } },
      ],
    });

    perfil = TestBed.runInInjectionContext(() => new Perfil());
  });

  it('updates the password and clears form values after success', () => {
    perfil.senhaAtual = 'SenhaAtual123';
    perfil.novaSenha = 'NovaSenhaSegura123';
    perfil.confirmarNovaSenha = 'NovaSenhaSegura123';

    perfil.alterarSenha();

    expect(authMock.alterarSenha).toHaveBeenCalledWith(
      'SenhaAtual123',
      'NovaSenhaSegura123',
    );
    expect(perfil.senhaAtual).toBe('');
    expect(perfil.novaSenha).toBe('');
    expect(perfil.confirmarNovaSenha).toBe('');
    expect(perfil.tipoMensagemSenha()).toBe('sucesso');
  });

  it('does not send mismatching new passwords to the backend', () => {
    perfil.senhaAtual = 'SenhaAtual123';
    perfil.novaSenha = 'NovaSenhaSegura123';
    perfil.confirmarNovaSenha = 'OutraSenhaSegura123';

    perfil.alterarSenha();

    expect(authMock.alterarSenha).not.toHaveBeenCalled();
    expect(perfil.mensagemSenha()).toBe('As novas senhas não coincidem.');
    expect(perfil.tipoMensagemSenha()).toBe('erro');
  });
});
