import { InjectRepository } from '@mikro-orm/nestjs';
import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { User } from 'src/core/entities/user.entity';
import { PointRepository } from 'src/infrastructure/database/repositories/point.repository';
import { UserRepository } from 'src/infrastructure/database/repositories/user.repository';
import { Point, PointType } from '../../core/entities/point.entity';
import { CreatePointDto } from '../dto/create-point.dto';
import { UpdatePointDto } from '../dto/update-point.dto';

@Injectable()
export class PointsService {
  private readonly logger = new Logger(PointsService.name);

  constructor(
    @InjectRepository(Point)
    private readonly pointRepository: PointRepository,
    @InjectRepository(User)
    private readonly userRepository: UserRepository,
  ) { }

  async findAll(filters?: { type?: PointType; lat?: number; long?: number; radius?: number }) {
    const { type, lat, long, radius } = filters || {};

    if ((lat || long || radius) && (!lat || !long || !radius))
      throw new BadRequestException(
        'Los parámetros de proximidad (lat, long, radius) deben proporcionarse juntos'
      );

    if (lat && long && radius) {
      if (radius <= 0)
        throw new BadRequestException('El radio debe ser mayor a 0');

      return this.pointRepository.findByProximity(lat, long, radius, type);
    }

    if (type)
      return this.pointRepository.findByType(type);

    return this.pointRepository.findAll();
  }

  async findOne(id: string) {
    const point = await this.pointRepository.findById(id);
    if (!point)
      throw new NotFoundException(`Punto con ID ${id} no encontrado`);

    return point;
  }

  async create(createPointDto: CreatePointDto, userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user)
      throw new NotFoundException('Usuario no encontrado');

    const point = new Point(
      createPointDto.latitude,
      createPointDto.longitude,
      createPointDto.type,
      user,
      createPointDto.description
    );

    return await this.pointRepository.createPoint(point);
  }

  async update(id: string, updatePointDto: UpdatePointDto, userId: string) {
    const point = await this.pointRepository.findById(id);
    if (!point)
      throw new NotFoundException(`Punto con ID ${id} no encontrado`);

    if (point.user.userid !== userId)
      throw new ForbiddenException('Solo puedes actualizar tus propios puntos');

    Object.assign(point, updatePointDto);

    return await this.pointRepository.updatePoint(point);
  }

  async remove(geopointid: string, userId: string) {
    const point = await this.pointRepository.findById(geopointid);
    if (!point)
      throw new NotFoundException(`Punto con ID ${geopointid} no encontrado`);

    if (point.user.userid !== userId)
      throw new ForbiddenException('Solo puedes eliminar tus propios puntos');

    const deleted = await this.pointRepository.deletePoint(geopointid);
    if (!deleted)
      throw new Error('Punto no encontrado o no autorizado');
  }

  async getUserPoints(userId: string) {
    return this.pointRepository.findByUser(userId);
  }
}