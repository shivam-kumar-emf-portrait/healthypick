import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class ImagesService {
  private supabase: SupabaseClient;
  private readonly bucketName = 'product-images';

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_SECRET_KEY as string
    );
  }

  async uploadImage(file: Express.Multer.File, folder: string): Promise<{ url: string; path: string }> {
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.round(Math.random() * 1e9)}.${fileExtension}`;

    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      console.error('Supabase upload error:', error);
      throw new InternalServerErrorException('Failed to upload image');
    }

    const { data: publicUrlData } = this.supabase.storage
      .from(this.bucketName)
      .getPublicUrl(data.path);

    return {
      url: publicUrlData.publicUrl,
      path: data.path,
    };
  }

  async deleteImage(path: string): Promise<void> {
    if (!path) return;
    const { error } = await this.supabase.storage
      .from(this.bucketName)
      .remove([path]);
      
    if (error) {
      console.error('Supabase delete error:', error);
      throw new InternalServerErrorException('Failed to delete image');
    }
  }
}
