import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateProfileDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nome?: string;

  @IsOptional()
  @IsString()
  @MaxLength(70_000)
  @Matches(
    /^(?:assets\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+\.[A-Za-z0-9]+)?|data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
  )
  fotoPerfil?: string;
}
