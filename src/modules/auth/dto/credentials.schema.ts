import { z } from 'zod';

export const emailSchema = z
  .email({ error: '邮箱格式不正确' })
  .max(255, { error: '邮箱不能超过255个字符' });

export const newPasswordSchema = z
  .string({ error: '密码不能为空' })
  .min(8, { error: '密码至少8位' })
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    error: '密码必须包含大小写字母和数字',
  });
