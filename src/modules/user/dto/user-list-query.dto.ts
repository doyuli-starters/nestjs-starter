import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

function positiveQueryInteger(field: string, max: number) {
  const error = `${field} must be an integer between 1 and ${max}`;
  return z
    .string({ error })
    .regex(/^\d+$/, { error })
    .transform(Number)
    .pipe(z.int({ error }).min(1, { error }).max(max, { error }));
}

const userListQuerySchema = z.object({
  page: positiveQueryInteger('page', 1_000_000).default(1),
  pageSize: positiveQueryInteger('pageSize', 100).default(20),
});

export class UserListQueryDto extends createZodDto(userListQuerySchema) {}
