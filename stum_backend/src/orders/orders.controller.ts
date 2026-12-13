import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import {
  JwtAuthGuard,
  type RequestAutenticada,
} from '../auth/jwt-auth.guard.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('pedidos')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  criar(@Req() request: RequestAutenticada, @Body() dto: CreateOrderDto) {
    return this.ordersService.criar(request.usuario.sub, dto);
  }

  @Get()
  listar(@Req() request: RequestAutenticada) {
    return this.ordersService.listar(request.usuario.sub);
  }
}