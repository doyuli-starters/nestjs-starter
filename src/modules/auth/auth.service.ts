import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { and, DrizzleQueryError, eq, isNull } from 'drizzle-orm';
import {
  EmailExistsException,
  InvalidCredentialsException,
} from '#/common/exceptions/index.js';
import { AuditLogService, AuditAction } from '#/common/logger/index.js';
import { UserRegisteredEvent } from '#/common/events/events/index.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { DATABASE_CONNECTION, users, type Database } from '#/database/index.js';
import { hashPassword, comparePassword } from '#/common/utils/index.js';
import { EmitEvent } from '#/common/enums/index.js';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private auditLogService: AuditLogService,
    private eventEmitter: EventEmitter2,
    @Inject(DATABASE_CONNECTION) private readonly db: Database,
  ) {}

  async register({ email, password }: RegisterDto, name?: string) {
    const user = { id: randomUUID(), email };
    const hashedPassword = await hashPassword(password);

    try {
      await this.db
        .insert(users)
        .values({ ...user, password: hashedPassword, name });
    } catch (error) {
      if (this.isDuplicateEmailError(error)) {
        throw new EmailExistsException();
      }
      throw error;
    }

    this.auditLogService.log({
      action: AuditAction.USER_REGISTER,
      userId: user.id,
      metadata: { email },
    });

    this.eventEmitter.emit(
      EmitEvent.USER_REGISTERED,
      new UserRegisteredEvent(user.id, user.email),
    );

    return this.generateToken(user);
  }

  async login({ email, password }: LoginDto) {
    const [user] = await this.db
      .select({ id: users.id, email: users.email, password: users.password })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);
    if (!user?.password || !(await comparePassword(password, user.password))) {
      throw new InvalidCredentialsException();
    }

    this.auditLogService.log({
      action: AuditAction.USER_LOGIN,
      userId: user.id,
      metadata: { email },
    });

    return this.generateToken(user);
  }

  private generateToken(user: Pick<typeof users.$inferSelect, 'id' | 'email'>) {
    const payload = { sub: user.id, email: user.email };
    return { access_token: this.jwtService.sign(payload), userId: user.id };
  }

  private isDuplicateEmailError(error: unknown): boolean {
    const cause = error instanceof DrizzleQueryError ? error.cause : error;
    return (
      typeof cause === 'object' &&
      cause !== null &&
      (('code' in cause && cause.code === 'ER_DUP_ENTRY') ||
        ('errno' in cause && cause.errno === 1062))
    );
  }
}
