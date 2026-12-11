import {
  Logger,
  type ArgumentMetadata,
  type ArgumentsHost,
} from '@nestjs/common';
import { ZodValidationException, ZodValidationPipe } from 'nestjs-zod';
import { AllExceptionFilter } from '../src/common/filters/all-exception.filter.js';
import { LoginDto } from '../src/modules/auth/dto/login.dto.js';
import { RegisterDto } from '../src/modules/auth/dto/register.dto.js';
import { ChangePasswordDto } from '../src/modules/user/dto/change-password.dto.js';

describe('request validation', () => {
  const pipe = new ZodValidationPipe();

  function parse(
    metatype: ArgumentMetadata['metatype'],
    value: unknown,
  ): unknown {
    return pipe.transform(value, { type: 'body', metatype });
  }

  it('strips unknown registration fields', () => {
    const credentials = {
      email: 'starter@example.com',
      password: 'Starter123',
    };

    expect(parse(RegisterDto, { ...credentials, role: 'admin' })).toEqual(
      credentials,
    );
  });

  it.each([
    [RegisterDto, { email: 'invalid', password: 'weak' }, '邮箱格式不正确'],
    [
      RegisterDto,
      { email: 'starter@example.com', password: 'weak' },
      '密码至少8位',
    ],
    [LoginDto, { email: 'starter@example.com', password: '' }, '密码不能为空'],
    [
      ChangePasswordDto,
      { oldPassword: '', newPassword: 'Starter123' },
      '原密码不能为空',
    ],
    [
      ChangePasswordDto,
      { oldPassword: 'Starter123', newPassword: 'lowercase1' },
      '密码必须包含大小写字母和数字',
    ],
  ])('returns a 400 with the validation message', (dto, body, message) => {
    let error: unknown;
    try {
      parse(dto, body);
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(ZodValidationException);

    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/test' }),
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;
    const logError = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});
    try {
      new AllExceptionFilter().catch(error, host);
    } finally {
      logError.mockRestore();
    }

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 5001,
        data: null,
        message: expect.stringContaining(message),
        path: '/test',
      }),
    );
  });
});
