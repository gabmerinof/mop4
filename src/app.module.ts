import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE, APP_FILTER } from '@nestjs/core';
import { AuthModule } from './application/auth/auth.module';
import { PointsModule } from './application/points/points.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { GlobalExceptionFilter } from './infrastructure/common/filters/global-exception.filter';
import { AppConfigModule } from './infrastructure/config/config.module';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    AuthModule,
    PointsModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule { }
