import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(q?: string, sortBy?: string, order: 'asc' | 'desc' = 'asc', categoryId?: string) {
    const where: any = { isVisible: true };
    
    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      // Map frontend sorting keys to database fields
      if (sortBy === 'price') orderBy.price = order;
      else if (sortBy === 'protein') orderBy.protein = order;
      else if (sortBy === 'sugar') orderBy.totalSugar = order;
      else orderBy.createdAt = 'desc'; // Default fallback
    } else {
      orderBy.createdAt = 'desc';
    }

    return this.prisma.product.findMany({
      where,
      orderBy,
      include: {
        images: true,
        tags: true,
        links: true,
        category: true,
      },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        tags: true,
        links: true,
        category: true,
      },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(dto: CreateProductDto) {
    const { tags, images, links, ...productData } = dto;

    return this.prisma.product.create({
      data: {
        ...productData,
        tags: tags ? { create: tags.map(name => ({ name })) } : undefined,
        images: images ? { create: images.map(img => ({ url: img.url, path: img.path })) } : undefined,
        links: links ? { create: links } : undefined,
      },
      include: { images: true, tags: true, links: true },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const { tags, images, links, ...productData } = dto;

    // For a real production app, you might want to handle partial updates of tags/images/links
    // For simplicity in this architecture, we replace them if provided.
    
    return this.prisma.$transaction(async (tx) => {
      if (tags) {
        await tx.productTag.deleteMany({ where: { productId: id } });
      }
      if (images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }
      if (links) {
        await tx.productExternalLink.deleteMany({ where: { productId: id } });
      }

      return tx.product.update({
        where: { id },
        data: {
          ...productData,
          tags: tags ? { create: tags.map(name => ({ name })) } : undefined,
          images: images ? { create: images.map(img => ({ url: img.url, path: img.path })) } : undefined,
          links: links ? { create: links } : undefined,
        },
        include: { images: true, tags: true, links: true },
      });
    });
  }

  async remove(id: string) {
    return this.prisma.product.delete({
      where: { id },
    });
  }
}
