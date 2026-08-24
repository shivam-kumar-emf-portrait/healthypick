import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as crypto from 'crypto';
@Injectable()
export class AuthService {

  constructor(
    private prisma: PrismaService,
  ) {
  }

  async register(dto: any) { throw new Error('Not implemented'); }
  private async sendVerificationCode(userId: string, email: string) { throw new Error('Not implemented'); }
  async verifyEmail(email: string, token: string) { throw new Error('Not implemented'); }
  async login(dto: any) { throw new Error('Not implemented'); }
  private async generateTokens(userId: string, role: string) { throw new Error('Not implemented'); }
}
