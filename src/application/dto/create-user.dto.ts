import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'johndoe', description: 'Nombre de usuario único' })
  @IsString()
  @MinLength(3, { message: 'username debe tener al menos 3 caracteres.' })
  @MaxLength(50, { message: 'username debe tener al maximo 50 caracteres.' })
  username!: string;

  @ApiProperty({ example: 'password123', description: 'Contraseña segura', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'password debe tener al menos 6 caracteres.' })
  password!: string;

  @ApiProperty({ example: 'john@example.com', description: 'Email opcional', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;
}