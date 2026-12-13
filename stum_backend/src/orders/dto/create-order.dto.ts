import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsString,
  Matches,
} from 'class-validator';

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @Matches(/^[a-f\d]{24}$/i, {
    each: true,
    message: 'Cada produtoId deve ser um ID válido.',
  })
  produtoIds: string[];

  @IsIn(['pix', 'cartao'])
  metodoPagamento: 'pix' | 'cartao';
}