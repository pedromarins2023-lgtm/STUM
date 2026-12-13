import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import type { UserDocument } from '../users/user.schema.js';
import { UsersService } from '../users/users.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

// Mesma duração da sessão no Angular: 30 minutos
export const DURACAO_SESSAO_SEGUNDOS = 30 * 60;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async cadastrar(dto: RegisterDto) {
    const senhaHash = await hash(dto.senha, 12);

    const usuario = await this.usersService.criar({
      nome: dto.nome,
      email: dto.email,
      senhaHash,
    });

    return this.paraResposta(usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.usersService.buscarPorEmailComSenha(dto.email);

    // A mesma mensagem nos dois casos, sem indicar qual dado está errado
    if (!usuario || !(await compare(dto.senha, usuario.senhaHash))) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: usuario.id as string,
      tipo: usuario.tipo,
    });

    return {
      user: this.paraResposta(usuario),
      accessToken,
      expiresAt: Date.now() + DURACAO_SESSAO_SEGUNDOS * 1000,
    };
  }
  async perfil(id: string) {
    const usuario = await this.usersService.buscarPorId(id);

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    return this.paraResposta(usuario);
  }

  async alterarSenha(usuarioId: string, dto: ChangePasswordDto) {
    const usuario = await this.usersService.buscarPorIdComSenha(usuarioId);

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    if (!(await compare(dto.senhaAtual, usuario.senhaHash))) {
      throw new BadRequestException('A senha atual está incorreta.');
    }

    if (await compare(dto.novaSenha, usuario.senhaHash)) {
      throw new BadRequestException(
        'A nova senha deve ser diferente da senha atual.',
      );
    }

    const novaSenhaHash = await hash(dto.novaSenha, 12);
    const atualizada = await this.usersService.atualizarSenha(
      usuarioId,
      usuario.senhaHash,
      novaSenhaHash,
    );

    if (!atualizada) {
      throw new BadRequestException(
        'A senha foi alterada em outra solicitação. Tente novamente.',
      );
    }

    return { message: 'Senha alterada com sucesso.' };
  }

  async atualizarPerfil(usuarioId: string, dto: UpdateProfileDto) {
    if (dto.nome === undefined && dto.fotoPerfil === undefined) {
      throw new BadRequestException('Informe ao menos um dado para atualizar.');
    }

    const usuario = await this.usersService.atualizarPerfil(usuarioId, {
      ...(dto.nome !== undefined ? { nome: dto.nome } : {}),
      ...(dto.fotoPerfil !== undefined
        ? { fotoPerfil: dto.fotoPerfil }
        : {}),
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    return this.paraResposta(usuario);
  }

  // Mesmo formato do AuthUser usado no Angular
  private paraResposta(usuario: UserDocument) {
    return {
      id: usuario.id as string,
      nome: usuario.nome,
      email: usuario.email,
      tipo: usuario.tipo,
      fotoPerfil: usuario.fotoPerfil,
    };
  }
}