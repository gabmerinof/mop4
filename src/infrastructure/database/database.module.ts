import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Point } from '../../core/entities/point.entity';
import { User } from '../../core/entities/user.entity';
import { DatabaseConfig } from '../config/database.config';
import mikroOrmConfig from './mikro-orm.config';
import { PointRepository } from './repositories/point.repository';
import { UserRepository } from './repositories/user.repository';
import { PointsService } from 'src/application/use-cases/points.service';

@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get<DatabaseConfig>('database');

        return mikroOrmConfig(dbConfig!);
      },
      inject: [ConfigService],
      driver: PostgreSqlDriver
    }),
    MikroOrmModule.forFeature([User, Point]),
  ],
  providers: [
    UserRepository,
    {
      provide: 'IUserRepository',
      useClass: UserRepository,
    },
    PointsService,
    {
      provide: 'IPointRepository',
      useClass: PointRepository,
    },
  ],
  exports: [
    UserRepository,
    'IUserRepository',
    PointsService,
    'IPointRepository',
    MikroOrmModule
  ],
})

export class DatabaseModule { }