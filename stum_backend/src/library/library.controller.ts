import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import {
  JwtAuthGuard,
  type RequestAutenticada,
} from '../auth/jwt-auth.guard.js';
import { LibraryService } from './library.service.js';

@Controller('biblioteca')
@UseGuards(JwtAuthGuard)
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Get()
  listar(@Req() request: RequestAutenticada) {
    return this.libraryService.listar(request.usuario.sub);
  }
}