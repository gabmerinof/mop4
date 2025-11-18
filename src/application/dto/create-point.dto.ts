import { IsEnum, IsNumber, IsString, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PointType } from '../../core/entities/point.entity';

export class CreatePointDto {
  @ApiProperty({ example: 40.7128, description: 'Latitud entre -90 y 90' })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ example: -74.0060, description: 'Longitud entre -180 y 180' })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiProperty({
    enum: PointType,
    example: PointType.ACCIDENT,
    description: 'Tipo de punto de georreferencia'
  })
  @IsEnum(PointType)
  type!: PointType;

  @ApiProperty({
    example: 'Accidente automovilístico en la intersección',
    description: 'Descripción opcional del evento',
    required: false
  })
  @IsString()
  @IsOptional()
  description?: string;
}