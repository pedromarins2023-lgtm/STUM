import {
  Body,
  Controller,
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
import { ChatService } from './chat.service.js';
import { SendMessageDto } from './dto/send-message.dto.js';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get(':usuarioId/mensagens')
  listar(
    @Req() request: RequestAutenticada,
    @Param('usuarioId') usuarioId: string,
    @Query('apos') apos?: string,
  ) {
    return this.chatService.listar(request.usuario.sub, usuarioId, apos);
  }

  @Post(':usuarioId/mensagens')
  enviar(
    @Req() request: RequestAutenticada,
    @Param('usuarioId') usuarioId: string,
    @Body() dados: SendMessageDto,
  ) {
    return this.chatService.enviar(
      request.usuario.sub,
      usuarioId,
      dados.texto,
    );
  }
}
