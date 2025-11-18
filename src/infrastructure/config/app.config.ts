import { registerAs } from '@nestjs/config';

export interface AppConfig {
  port: number;
  env: string;
  name: string;
  version: string;
  globalPrefix: string;
}

export default registerAs('app', (): AppConfig => ({
  port: parseInt(process.env.PORT || '3000', 10),
  env: process.env.NODE_ENV || 'development',
  name: process.env.APP_NAME || 'Traffic GeoPoints API',
  version: process.env.APP_VERSION || '1.0.0',
  globalPrefix: process.env.GLOBAL_PREFIX || 'api/v1',
}));