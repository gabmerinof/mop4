import { MikroOrmModuleOptions  as Options } from '@mikro-orm/nestjs';
import { TsMorphMetadataProvider } from '@mikro-orm/reflection';
import { DatabaseConfig } from '../config/database.config';
import { defineConfig, PostgreSqlDriver, NullCacheAdapter } from '@mikro-orm/postgresql';

export const mikroOrmConfig = (dbConfig: DatabaseConfig): Options<PostgreSqlDriver> => defineConfig({
  entities: ['./dist/core/entities'],
  entitiesTs: ['./src/core/entities'],
  dbName: dbConfig.name,
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.username,
  password: dbConfig.password,
  resultCache: { adapter: NullCacheAdapter, expiration: 0 },
  metadataProvider: TsMorphMetadataProvider,
  migrations: {
    path: 'dist/infrastructure/database/migrations',
    pathTs: 'src/infrastructure/database/migrations',
    glob: '!(*.d).{js,ts}',
    transactional: true,
    disableForeignKeys: false,
  },
  extensions: [],
  pool: {
    min: 2,
    max: 10,
  },
  forceUtcTimezone: true,
  debug: dbConfig.debug,
  logger: console.log,
});

export default mikroOrmConfig;