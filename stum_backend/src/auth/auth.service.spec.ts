import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import type { JwtService } from '@nestjs/jwt';
import type { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService password change', () => {
  const usuarioId = 'user-1';
  const senhaAtual = 'SenhaAtual123';
  let senhaHashAtual: string;
  let usersService: {
    buscarPorIdComSenha: ReturnType<typeof vi.fn>;
    atualizarSenha: ReturnType<typeof vi.fn>;
  };
  let service: AuthService;

  beforeEach(async () => {
    senhaHashAtual = await hash(senhaAtual, 4);
    usersService = {
      buscarPorIdComSenha: vi.fn().mockResolvedValue({
        id: usuarioId,
        senhaHash: senhaHashAtual,
      }),
      atualizarSenha: vi.fn().mockResolvedValue(true),
    };
    service = new AuthService(
      usersService as unknown as UsersService,
      {} as JwtService,
    );
  });

  it('updates the password only after validating the current one', async () => {
    const resposta = await service.alterarSenha(usuarioId, {
      senhaAtual,
      novaSenha: 'NovaSenhaSegura123',
    });
    const [id, hashAnterior, hashNovo] =
      usersService.atualizarSenha.mock.calls[0];

    expect(resposta.message).toBe('Senha alterada com sucesso.');
    expect(usersService.buscarPorIdComSenha).toHaveBeenCalledWith(usuarioId);
    expect(id).toBe(usuarioId);
    expect(hashAnterior).toBe(senhaHashAtual);
    await expect(compare('NovaSenhaSegura123', hashNovo)).resolves.toBe(true);
  });

  it('rejects an incorrect current password without updating the account', async () => {
    await expect(
      service.alterarSenha(usuarioId, {
        senhaAtual: 'senha-errada',
        novaSenha: 'NovaSenhaSegura123',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(usersService.atualizarSenha).not.toHaveBeenCalled();
  });

  it('rejects reusing the current password', async () => {
    await expect(
      service.alterarSenha(usuarioId, {
        senhaAtual,
        novaSenha: senhaAtual,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(usersService.atualizarSenha).not.toHaveBeenCalled();
  });

  it('rejects if the account no longer exists', async () => {
    usersService.buscarPorIdComSenha.mockResolvedValue(null);

    await expect(
      service.alterarSenha(usuarioId, {
        senhaAtual,
        novaSenha: 'NovaSenhaSegura123',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('reports a concurrent password change instead of overwriting it', async () => {
    usersService.atualizarSenha.mockResolvedValue(false);

    await expect(
      service.alterarSenha(usuarioId, {
        senhaAtual,
        novaSenha: 'NovaSenhaSegura123',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
