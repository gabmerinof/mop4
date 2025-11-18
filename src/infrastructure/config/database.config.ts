import { registerAs } from '@nestjs/config';

export interface DatabaseConfig {
  host?: string;
  port?: number;
  name?: string;
  username?: string;
  password?: string;
  debug?: boolean;
}

export default registerAs('database', (): DatabaseConfig => ({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '0', 10),
  name: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  debug: process.env.DB_DEBUG === 'true',
}));