import { IsString, IsOptional, IsBoolean, IsInt, IsEnum } from 'class-validator';
import { DestinationType } from '@prisma/client';

export class CreateAdvertisementDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  subtitle?: string;

  @IsString()
  imageUrl: string;

  @IsString()
  @IsOptional()
  imagePath?: string;

  @IsInt()
  @IsOptional()
  order?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsEnum(DestinationType)
  destinationType: DestinationType;

  @IsString()
  @IsOptional()
  destinationId?: string;
}

export class UpdateAdvertisementDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  subtitle?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  imagePath?: string;

  @IsInt()
  @IsOptional()
  order?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsEnum(DestinationType)
  @IsOptional()
  destinationType?: DestinationType;

  @IsString()
  @IsOptional()
  destinationId?: string;
}
