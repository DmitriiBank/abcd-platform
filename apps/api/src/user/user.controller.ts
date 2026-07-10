import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  ForbiddenException,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtGuard } from '../common/guards/auth.guard';
import { Authorization } from '../common/decorators/authorization.decorator';
import { CurrentUser } from '../common/decorators/authorized.decorator';
import { Role, User } from '@prisma/client';

@UseGuards(JwtGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Authorization(Role.ADMIN)
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() currentUser: User) {
    this.assertSelfOrAdmin(currentUser, id);
    return this.userService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: User,
  ) {
    this.assertSelfOrAdmin(currentUser, id);
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() currentUser: User) {
    this.assertSelfOrAdmin(currentUser, id);
    return this.userService.remove(id);
  }

  private assertSelfOrAdmin(currentUser: User, targetId: string) {
    if (currentUser.id !== targetId && currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException('You can only access your own account');
    }
  }
}
