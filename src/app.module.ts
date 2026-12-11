import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import {
  appConfig,
  jwtConfig,
  redisConfig,
  configValidationSchema,
} from './config/index.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import {
  RequestIdMiddleware,
  LoggerMiddleware,
} from './common/middleware/index.js';
import { LoggerModule } from './common/logger/index.js';
import { RedisModule } from './common/redis/index.js';
import { JwtAuthGuard } from './common/guards/index.js';
import { EventsModule } from './common/events/events.module.js';
import { DatabaseModule } from './database/index.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UserModule } from './modules/user/user.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [appConfig, jwtConfig, redisConfig],
      validationSchema: configValidationSchema,
    }),
    DatabaseModule,
    LoggerModule,
    RedisModule,
    EventsModule,
    AuthModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
