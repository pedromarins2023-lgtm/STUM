import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  type RequestAutenticada,
} from '../auth/jwt-auth.guard.js';
import { SearchUsersDto } from './dto/search-users.dto.js';
import { FriendsService } from './friends.service.js';

@Controller('amigos')
@UseGuards(JwtAuthGuard)
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Get('buscar')
  buscar(
    @Req() request: RequestAutenticada,
    @Query() query: SearchUsersDto,
  ) {
    return this.friendsService.buscar(request.usuario.sub, query.q);
  }

  @Get('solicitacoes')
  listarSolicitacoes(@Req() request: RequestAutenticada) {
    return this.friendsService.listarSolicitacoes(request.usuario.sub);
  }

  @Get('perfis/:usuarioId')
  verPerfil(@Param('usuarioId') usuarioId: string) {
    return this.friendsService.verPerfil(usuarioId);
  }

  @Get()
  listarAmigos(@Req() request: RequestAutenticada) {
    return this.friendsService.listarAmigos(request.usuario.sub);
  }

  @Post('solicitacoes/:usuarioId')
  solicitar(
    @Req() request: RequestAutenticada,
    @Param('usuarioId') usuarioId: string,
  ) {
    return this.friendsService.solicitar(request.usuario.sub, usuarioId);
  }

  @Post('solicitacoes/:id/aceitar')
  aceitar(
    @Req() request: RequestAutenticada,
    @Param('id') id: string,
  ) {
    return this.friendsService.aceitar(request.usuario.sub, id);
  }

  @Delete('solicitacoes/:id')
  recusar(
    @Req() request: RequestAutenticada,
    @Param('id') id: string,
  ) {
    return this.friendsService.recusar(request.usuario.sub, id);
  }
}
