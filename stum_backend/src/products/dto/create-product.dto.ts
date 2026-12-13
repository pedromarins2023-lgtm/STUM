import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// Aceita endereço http(s) ou caminho interno do projeto (assets/...)
const IMAGEM_VALIDA = /^(https?:\/\/|\/?assets\/)/;
const MENSAGEM_IMAGEM =
  'A imagem deve ser um endereço http(s) ou um caminho assets/...';

const limpar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateProductDto {
  @Transform(limpar)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100000)
  preco: number;

  @Transform(limpar)
  @IsString()
  @MaxLength(500)
  @Matches(IMAGEM_VALIDA, { message: MENSAGEM_IMAGEM })
  imagem: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @Matches(IMAGEM_VALIDA, { each: true, message: MENSAGEM_IMAGEM })
  imagens?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  tags?: string[];

  @IsOptional()
  @Transform(limpar)
  @IsString()
  @MaxLength(2000)
  descricao?: string;

  @IsOptional()
  @Transform(limpar)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  trailerUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  steamAppId?: number;
}