import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { emailSchema, newPasswordSchema } from './credentials.schema.js';

const registerSchema = z.object({
  email: emailSchema,
  password: newPasswordSchema,
});

export class RegisterDto extends createZodDto(registerSchema) {}
