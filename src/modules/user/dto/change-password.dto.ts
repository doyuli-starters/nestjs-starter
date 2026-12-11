import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { newPasswordSchema } from '../../auth/dto/credentials.schema.js';

const changePasswordSchema = z.object({
  oldPassword: z.string({ error: '原密码不能为空' }).min(1, '原密码不能为空'),
  newPassword: newPasswordSchema,
});

export class ChangePasswordDto extends createZodDto(changePasswordSchema) {}
