import { Module } from '@nestjs/common';
import { PointsController } from '../controllers/points.controller';
import { PointsService } from '../use-cases/points.service';
import { DatabaseModule } from '../../infrastructure/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PointsController],
  providers: [PointsService],
  exports: [PointsService],
})
export class PointsModule { }