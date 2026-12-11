import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { ERROR_CODES } from '#/common/constants/index.js';
import { Cacheable } from '#/common/decorators/index.js';
import { BusinessException } from '#/common/exceptions/index.js';
import { AuditAction, AuditLogService } from '#/common/logger/index.js';
import { comparePassword, hashPassword } from '#/common/utils/index.js';
import { DATABASE_CONNECTION, users, type Database } from '#/database/index.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

const profileColumns = {
  id: users.id,
  email: users.email,
  name: users.name,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

export type UserProfile = Pick<
  typeof users.$inferSelect,
  keyof typeof profileColumns
>;

const USER_CACHE_PREFIX = 'user:profile';
const USER_CACHE_TTL = 300;

@Injectable()
export class UserService {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Database,
    private readonly auditLogService: AuditLogService,
  ) {}

  @Cacheable({
    prefix: USER_CACHE_PREFIX,
    ttl: USER_CACHE_TTL,
  })
  async findOne(id: string): Promise<UserProfile> {
    const [user] = await this.db
      .select(profileColumns)
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .limit(1);
    if (!user) {
      throw new BusinessException(
        ERROR_CODES.USER.NOT_FOUND.code,
        ERROR_CODES.USER.NOT_FOUND.message,
      );
    }
    return user;
  }

  async changePassword(id: string, dto: ChangePasswordDto): Promise<void> {
    const activeUser = and(eq(users.id, id), isNull(users.deletedAt));
    const [user] = await this.db
      .select({ password: users.password })
      .from(users)
      .where(activeUser)
      .limit(1);
    if (!user) {
      throw new BusinessException(
        ERROR_CODES.USER.NOT_FOUND.code,
        ERROR_CODES.USER.NOT_FOUND.message,
      );
    }

    if (
      !user.password ||
      !(await comparePassword(dto.oldPassword, user.password))
    ) {
      throw new BusinessException(
        ERROR_CODES.AUTH.INVALID_CREDENTIALS.code,
        ERROR_CODES.AUTH.INVALID_CREDENTIALS.message,
      );
    }

    await this.db
      .update(users)
      .set({ password: await hashPassword(dto.newPassword) })
      .where(activeUser);

    this.auditLogService.log({
      action: AuditAction.PASSWORD_CHANGE,
      userId: id,
    });
  }
}
