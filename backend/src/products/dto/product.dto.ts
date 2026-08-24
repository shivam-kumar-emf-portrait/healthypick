import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductLinkDto {
  @IsString()
  @IsNotEmpty()
  storeName: string;

  @IsString()
  @IsNotEmpty()
  url: string;
}

export class CreateProductImageDto {
  @IsString()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsOptional()
  path?: string;
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  brand: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @IsBoolean()
  @IsOptional()
  isVisible?: boolean;

  @IsString()
  @IsNotEmpty()
  ingredients: string;

  @IsString()
  @IsOptional()
  nutritionText?: string;

  @IsString()
  @IsOptional()
  nutritionImageUrl?: string;

  @IsString()
  @IsOptional()
  nutritionImagePath?: string;

  @IsString()
  @IsOptional()
  mainImageUrl?: string;

  @IsString()
  @IsOptional()
  mainImagePath?: string;

  @IsString()
  @IsOptional()
  subcategory?: string;

  @IsOptional()
  calories?: number;

  @IsOptional()
  protein?: number;

  @IsOptional()
  carbohydrates?: number;

  @IsOptional()
  totalSugar?: number;

  @IsOptional()
  addedSugar?: number;

  @IsOptional()
  totalFat?: number;

  @IsOptional()
  saturatedFat?: number;

  @IsOptional()
  dietaryFiber?: number;

  @IsOptional()
  sodium?: number;

  @IsOptional()
  price?: number;

  @IsString()
  @IsOptional()
  packSize?: string;

  @IsString()
  @IsOptional()
  availability?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductImageDto)
  @IsOptional()
  images?: CreateProductImageDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductLinkDto)
  @IsOptional()
  links?: CreateProductLinkDto[];
}

export class UpdateProductDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsOptional()
  subcategory?: string;

  @IsBoolean()
  @IsOptional()
  isVisible?: boolean;

  @IsString()
  @IsOptional()
  ingredients?: string;

  @IsString()
  @IsOptional()
  nutritionText?: string;

  @IsString()
  @IsOptional()
  nutritionImageUrl?: string;

  @IsString()
  @IsOptional()
  nutritionImagePath?: string;

  @IsString()
  @IsOptional()
  mainImageUrl?: string;

  @IsString()
  @IsOptional()
  mainImagePath?: string;

  @IsOptional()
  calories?: number;

  @IsOptional()
  protein?: number;

  @IsOptional()
  carbohydrates?: number;

  @IsOptional()
  totalSugar?: number;

  @IsOptional()
  addedSugar?: number;

  @IsOptional()
  totalFat?: number;

  @IsOptional()
  saturatedFat?: number;

  @IsOptional()
  dietaryFiber?: number;

  @IsOptional()
  sodium?: number;

  @IsOptional()
  price?: number;

  @IsString()
  @IsOptional()
  packSize?: string;

  @IsString()
  @IsOptional()
  availability?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductImageDto)
  @IsOptional()
  images?: CreateProductImageDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductLinkDto)
  @IsOptional()
  links?: CreateProductLinkDto[];
}
