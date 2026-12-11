import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { emailSchema } from './credentials.schema.js';

const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: '密码不能为空' }).min(1, '密码不能为空'),
});

export class LoginDto extends createZodDto(loginSchema) {}
