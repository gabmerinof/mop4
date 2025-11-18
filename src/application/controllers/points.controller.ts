import { Body, Controller, Delete, Get, Logger, Param, Post, Put, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreatePointDto } from '../../application/dto/create-point.dto';
import { UpdatePointDto } from '../../application/dto/update-point.dto';
import { PointsService } from '../../application/use-cases/points.service';
import { PointType } from '../../core/entities/point.entity';
import { JwtAuthGuard } from '../../infrastructure/auth/jwt-auth.guard';

@ApiTags('Puntos de Georreferencia')
@ApiBearerAuth()
@Controller('points')
@UseGuards(JwtAuthGuard)
export class PointsController {
  private readonly logger = new Logger(PointsController.name);

  constructor(private readonly pointsService: PointsService) { }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los puntos' })
  @ApiQuery({ name: 'type', enum: PointType, required: false })
  @ApiQuery({ name: 'lat', type: Number, required: false })
  @ApiQuery({ name: 'long', type: Number, required: false })
  @ApiQuery({ name: 'radius', type: Number, required: false })
  @ApiResponse({ status: 200, description: 'Lista de puntos obtenida exitosamente' })
  async findAll(@Query('type') type?: PointType, @Query('lat') lat?: number, @Query('long') long?: number, @Query('radius') radius?: number) {
    const filters: any = {};
    if (type) filters.type = type;
    if (lat && long && radius) {
      filters.lat = lat;
      filters.long = long;
      filters.radius = radius;
    }

    return this.pointsService.findAll(filters);
  }

  @Get(':geoPointId')
  @ApiOperation({ summary: 'Obtener un punto por ID' })
  @ApiResponse({ status: 200, description: 'Punto encontrado' })
  @ApiResponse({ status: 404, description: 'Punto no encontrado' })
  async findOne(@Param('geoPointId') id: string) {

    return this.pointsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo punto' })
  @ApiResponse({ status: 201, description: 'Punto creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  async create(@Body() createPointDto: CreatePointDto, @Request() req) {

    return this.pointsService.create(createPointDto, req.user.userId);
  }

  @Put(':geoPointId')
  @ApiOperation({ summary: 'Actualizar un punto existente' })
  @ApiResponse({ status: 200, description: 'Punto actualizado exitosamente' })
  @ApiResponse({ status: 403, description: 'No autorizado para actualizar este punto' })
  @ApiResponse({ status: 404, description: 'Punto no encontrado' })
  async update(
    @Param('geoPointId') geoPointId: string,
    @Body() updatePointDto: UpdatePointDto,
    @Request() req,
  ) {

    return this.pointsService.update(geoPointId, updatePointDto, req.user.userId);
  }

  @Delete(':geoPointId')
  @ApiOperation({ summary: 'Eliminar un punto' })
  @ApiResponse({ status: 200, description: 'Punto eliminado exitosamente' })
  @ApiResponse({ status: 403, description: 'No autorizado para eliminar este punto' })
  @ApiResponse({ status: 404, description: 'Punto no encontrado' })
  async remove(@Param('geoPointId') geoPointId: string, @Request() req) {
    await this.pointsService.remove(geoPointId, req.user.userId);

    return 'Punto eliminado exitosamente'
  }

  @Get('user/my-points')
  @ApiOperation({ summary: 'Obtener mis puntos' })
  @ApiResponse({ status: 200, description: 'Puntos del usuario obtenidos exitosamente' })
  async getMyPoints(@Request() req) {

    return this.pointsService.getUserPoints(req.user.userId);
  }
}