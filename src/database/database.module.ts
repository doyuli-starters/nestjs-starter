import { Global, Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/mysql2';
import { createPool } from 'mysql2/promise';
import * as schema from './schema/index.js';

export const DATABASE_CONNECTION = Symbol('DATABASE_CONNECTION');

function createDatabase(config: ConfigService) {
  const client = createPool({
    uri: config.getOrThrow<string>('DATABASE_URL'),
    connectionLimit: 20,
    maxIdle: 20,
    idleTimeout: 30_000,
    connectTimeout: 2_000,
  });

  return drizzle({ client, schema, mode: 'default' });
}

export type Database = ReturnType<typeof createDatabase>;

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_CONNECTION,
      inject: [ConfigService],
      useFactory: createDatabase,
    },
  ],
  exports: [DATABASE_CONNECTION],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DATABASE_CONNECTION) private readonly db: Database) {}

  async onApplicationShutdown(): Promise<void> {
    await this.db.$client.end();
  }
}
