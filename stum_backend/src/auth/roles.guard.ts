import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { TipoUsuario } from '../users/user.schema.js';
import type { RequestAutenticada } from './jwt-auth.guard.js';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permitidos = this.reflector.getAllAndOverride<TipoUsuario[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!permitidos) {
      return true;
    }

    const { usuario } = context.switchToHttp().getRequest<RequestAutenticada>();

    if (!usuario || !permitidos.includes(usuario.tipo)) {
      throw new ForbiddenException('Você não tem permissão para esta ação.');
    }

    return true;
  }
}