import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  type RequestAutenticada,
} from '../auth/jwt-auth.guard.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CommentsService } from './comments.service.js';

@Controller('produtos/:produtoId/comentarios')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  listar(@Param('produtoId') produtoId: string) {
    return this.commentsService.listar(produtoId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  adicionar(
    @Param('produtoId') produtoId: string,
    @Req() request: RequestAutenticada,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.adicionar(produtoId, request.usuario.sub, dto);
  }
}
