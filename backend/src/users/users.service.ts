import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOrCreateUser(clerkUserId: string, email: string) {
    // Check if user already exists by clerkUserId
    let user = await this.prisma.user.findUnique({
      where: { clerkUserId },
    });

    if (user) {
      return user;
    }

    // Check if user exists by email (for seamless migration)
    user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      // Link the existing user to the new Clerk ID
      return this.prisma.user.update({
        where: { id: user.id },
        data: { clerkUserId },
      });
    }

    // Determine admin role
    const role = email === 'askshivam9508@gmail.com' ? 'ADMIN' : 'USER';

    // Create new user (using try/catch to handle concurrent request race conditions)
    try {
      return await this.prisma.user.create({
        data: {
          clerkUserId,
          email,
          role,
        },
      });
    } catch (error: any) {
      // P2002 is Prisma's error code for unique constraint violation
      if (error.code === 'P2002') {
        return this.prisma.user.findUnique({
          where: { email },
        });
      }
      throw error;
    }
  }

  async getProfile(clerkUserId: string) {
    const user = await this.prisma.user.findUnique({
      where: { clerkUserId },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found in local database');
    }

    return user;
  }

  async deleteAccount(clerkUserId: string) {
    await this.prisma.user.delete({
      where: { clerkUserId },
    });
    return { message: 'Account deleted successfully' };
  }
}
