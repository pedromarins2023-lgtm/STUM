import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  senhaAtual: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  novaSenha: string;
}
