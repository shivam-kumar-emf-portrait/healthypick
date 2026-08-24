import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  getFavorites(@Request() req: any) {
    return this.favoritesService.getFavorites(req.user.clerkUserId);
  }

  @Get(':productId')
  checkFavorite(@Request() req: any, @Param('productId') productId: string) {
    return this.favoritesService.checkFavorite(req.user.clerkUserId, productId);
  }

  @Post(':productId/toggle')
  toggleFavorite(@Request() req: any, @Param('productId') productId: string) {
    return this.favoritesService.toggleFavorite(req.user.clerkUserId, productId);
  }
}
