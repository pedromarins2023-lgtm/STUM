import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { TipoUsuario } from '../users/user.schema.js';

export interface JwtPayload {
  sub: string;
  tipo: TipoUsuario;
}

export interface RequestAutenticada extends Request {
  usuario: JwtPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestAutenticada>();
    const [esquema, token] = request.headers.authorization?.split(' ') ?? [];

    if (esquema !== 'Bearer' || !token) {
      throw new UnauthorizedException('Faça login para continuar.');
    }

    try {
      // Confere a assinatura e a validade do token
      request.usuario = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    return true;
  }
}