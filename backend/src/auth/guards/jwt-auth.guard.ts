import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { verifyToken, createClerkClient } from '@clerk/clerk-sdk-node';
import { UsersService } from '../../users/users.service';

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
});

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid token');
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY,
      } as any);

      // Get user from Clerk
      const clerkUser = await clerkClient.users.getUser(decoded.sub);
      const email = clerkUser.emailAddresses[0]?.emailAddress;

      if (!email) {
        throw new UnauthorizedException('User has no email address');
      }

      // Find or create in DB
      const dbUser = await this.usersService.findOrCreateUser(decoded.sub, email);

      // Attach DB user to request
      request.user = dbUser;
      
      return true;
    } catch (err) {
      console.error('Clerk Auth Error:', err);
      throw new UnauthorizedException('Invalid token');
    }
  }
}
