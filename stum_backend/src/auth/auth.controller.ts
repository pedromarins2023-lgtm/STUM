import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { Roles } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';
import { JwtAuthGuard, type RequestAutenticada } from './jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  cadastrar(@Body() dto: RegisterDto) {
    return this.authService.cadastrar(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  alterarSenha(
    @Req() request: RequestAutenticada,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.alterarSenha(request.usuario.sub, dto);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  atualizarPerfil(
    @Req() request: RequestAutenticada,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.authService.atualizarPerfil(request.usuario.sub, dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  perfil(@Req() request: RequestAutenticada) {
    return this.authService.perfil(request.usuario.sub);
  }
    // Rota temporária para testar a permissão de administrador
  @Get('admin-teste')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  testeAdmin() {
    return { mensagem: 'Acesso de administrador liberado.' };
  }
}