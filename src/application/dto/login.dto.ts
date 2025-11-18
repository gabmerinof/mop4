import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'johndoe', description: 'Nombre de usuario' })
  @IsString()
  username!: string;

  @ApiProperty({ example: 'password123', description: 'Contraseña', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;
}