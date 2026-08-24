import { Controller, Get, Delete, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  getProfile(@Req() req: any) {
    return this.usersService.getProfile(req.user.clerkUserId);
  }

  @Delete('account')
  deleteAccount(@Req() req: any) {
    return this.usersService.deleteAccount(req.user.clerkUserId);
  }
}
