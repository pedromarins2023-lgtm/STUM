import { SetMetadata } from '@nestjs/common';
import type { TipoUsuario } from '../users/user.schema.js';

export const ROLES_KEY = 'roles';

// Marca quais tipos de usuário podem acessar a rota
export const Roles = (...tipos: TipoUsuario[]) => SetMetadata(ROLES_KEY, tipos);