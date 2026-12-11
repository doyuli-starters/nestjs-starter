import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { UserService } from './user.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { UserListQueryDto } from './dto/user-list-query.dto.js';
import { CurrentUser } from '#/common/decorators/current-user.decorator.js';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  listUsers(@Query() { page, pageSize }: UserListQueryDto) {
    return this.userService.list(page, pageSize);
  }

  @Get('profile')
  getProfile(@CurrentUser('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch('password')
  changePassword(
    @CurrentUser('id') id: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.userService.changePassword(id, dto);
  }
}
