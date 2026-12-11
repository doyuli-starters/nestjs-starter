import { ZodValidationException, ZodValidationPipe } from 'nestjs-zod';
import { UserListQueryDto } from '../src/modules/user/dto/user-list-query.dto.js';

describe('user list pagination query', () => {
  const pipe = new ZodValidationPipe();
  const parse = (query: object): unknown =>
    pipe.transform(query, { type: 'query', metatype: UserListQueryDto });

  it('uses defaults when pagination parameters are absent', () => {
    expect(parse({})).toEqual({ page: 1, pageSize: 20 });
  });

  it('converts decimal query parameters to numbers', () => {
    expect(parse({ page: '2', pageSize: '100' })).toEqual({
      page: 2,
      pageSize: 100,
    });
  });

  it.each([
    { page: '0' },
    { page: '1.5' },
    { page: '1000001' },
    { page: ['1', '2'] },
    { pageSize: '' },
    { pageSize: '-1' },
    { pageSize: '101' },
  ])('rejects invalid pagination parameters: %j', (query) => {
    expect(() => parse(query)).toThrow(ZodValidationException);
  });
});
