import compression from '@fastify/compress';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import disableCache from 'fastify-disablecache';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './infrastructure/common/interceptors/response.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: true,
      trustProxy: true,
      bodyLimit: 1073741824, // 1GB
      connectionTimeout: 60 * 1000, // 60 segundos
      keepAliveTimeout: 5000, // 5 segundos
      requestTimeout: 30000 // 30 segundos
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Traffic GeoPoints API')
    .setDescription('API para gestión de puntos de georreferencia en aplicaciones de tráfico')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  app.useGlobalInterceptors(new ResponseInterceptor());
  await app.register(disableCache);
  await app.register(helmet);
  await app.register(compression, {
    encodings: ['deflate', 'gzip'],
    inflateIfDeflated: true
  });
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '15 minutes'
  });

  app.enableShutdownHooks();
  await app.listen(port, '0.0.0.0');

  logger.log(`Servidor ejecutándose en: http://localhost:${port}/api`);
  logger.log(`Documentación disponible en: http://localhost:${port}/api/docs`);
}

bootstrap().catch(error => {
  console.error('Error al iniciar el servidor:', error);
  process.exit(1);
});