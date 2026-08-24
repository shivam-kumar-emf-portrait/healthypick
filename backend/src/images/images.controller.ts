import {
  Controller,
  Post,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
  HttpStatus,
  Body,
  BadRequestException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImagesService } from './images.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  private getFilePipe() {
    return new ParseFilePipeBuilder()
      .addFileTypeValidator({
        fileType: /(jpeg|jpg|png|webp)$/,
      })
      .addMaxSizeValidator({
        maxSize: 5 * 1024 * 1024, // 5MB
      })
      .build({
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      });
  }

  @Post('category')
  @UseInterceptors(FileInterceptor('file'))
  async uploadCategory(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    const validator = this.getFilePipe();
    await validator.transform(file);
    return this.imagesService.uploadImage(file, 'categories');
  }

  @Post('product-main')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProductMain(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    const validator = this.getFilePipe();
    await validator.transform(file);
    return this.imagesService.uploadImage(file, 'products/main');
  }

  @Post('product-additional')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProductAdditional(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    const validator = this.getFilePipe();
    await validator.transform(file);
    return this.imagesService.uploadImage(file, 'products/additional');
  }

  @Post('nutrition')
  @UseInterceptors(FileInterceptor('file'))
  async uploadNutrition(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    const validator = this.getFilePipe();
    await validator.transform(file);
    return this.imagesService.uploadImage(file, 'nutrition');
  }

  @Delete()
  async deleteImage(@Body('path') path: string) {
    if (!path) throw new BadRequestException('Path is required');
    await this.imagesService.deleteImage(path);
    return { message: 'Image deleted successfully' };
  }
}
