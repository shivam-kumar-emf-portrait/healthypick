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
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      // Map frontend sorting keys to database fields
      if (sortBy === 'price') orderBy.price = order;
      else if (sortBy === 'protein') orderBy.protein = order;
      else if (sortBy === 'sugar') orderBy.totalSugar = order;
      else orderBy.createdAt = 'desc'; // Default fallback
    } else if (!q) {
      // If there's a search query, skip default orderBy to allow manual relevance sorting
      orderBy.createdAt = 'desc';
    }

    const products = await this.prisma.product.findMany({
      where,
      orderBy: Object.keys(orderBy).length > 0 ? orderBy : undefined,
      include: {
        images: true,
        tags: true,
        links: true,
        category: true,
      },
    });

    // Apply manual relevance scoring if a search query is provided and no explicit sort is requested
    if (q && !sortBy) {
      const lowerQ = q.toLowerCase();
      
      const scoredProducts = products.map((prod) => {
        const pName = prod.name.toLowerCase();
        const pBrand = prod.brand.toLowerCase();
        let pScore = 0;
        
        if (pName === lowerQ) pScore = 110;
        else if (pName.startsWith(lowerQ)) pScore = 90;
        else if (`${pBrand} ${pName}` === lowerQ) pScore = 95;
        else if (pName.includes(lowerQ)) pScore = 70;
        else if (pBrand === lowerQ) pScore = 85;
        else if (pBrand.includes(lowerQ)) pScore = 60;
        else pScore = 40; // Fallback for description matches
        
        return { prod, score: pScore };
      });
      
      scoredProducts.sort((a, b) => b.score - a.score);
      return scoredProducts.map((sp) => sp.prod);
    }

    return products;
  }

  async search(q: string) {
    if (!q || q.trim() === '') return [];

    const lowerQ = q.toLowerCase();
    const suggestions: any[] = [];

    // Search Categories
    const categories = await this.prisma.category.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } }
        ]
      }
    });

    for (const cat of categories) {
      let score = 0;
      if (cat.name.toLowerCase() === lowerQ) score = 100;
      else if (cat.name.toLowerCase().includes(lowerQ)) score = 80;
      else score = 50;

      suggestions.push({
        id: cat.id,
        type: 'CATEGORY',
        title: cat.name,
        subtitle: cat.description || 'Category',
        imageUrl: cat.imageUrl,
        score
      });
    }

    // Search Products
    const products = await this.prisma.product.findMany({
      where: {
        isVisible: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { brand: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } }
        ]
      },
      include: { images: true }
    });

    const brandSet = new Set<string>();

    for (const prod of products) {
      const pName = prod.name.toLowerCase();
      const pBrand = prod.brand.toLowerCase();
      
      // Calculate Product Score
      let pScore = 0;
      if (pName === lowerQ) pScore = 110;
      else if (pName.startsWith(lowerQ)) pScore = 90;
      else if (`${pBrand} ${pName}` === lowerQ) pScore = 95;
      else if (pName.includes(lowerQ)) pScore = 70;
      else if (pBrand === lowerQ) pScore = 85;
      else if (pBrand.includes(lowerQ)) pScore = 60;
      else pScore = 40; // description match

      suggestions.push({
        id: prod.id,
        type: 'PRODUCT',
        title: prod.name,
        subtitle: prod.brand,
        imageUrl: prod.mainImageUrl || prod.images?.[0]?.url,
        score: pScore
      });

      // Also extract matching brands
      if (pBrand.includes(lowerQ) && !brandSet.has(pBrand)) {
        brandSet.add(pBrand);
        let bScore = 0;
        if (pBrand === lowerQ) bScore = 105;
        else if (pBrand.startsWith(lowerQ)) bScore = 85;
        else bScore = 65;

        suggestions.push({
          id: `brand-${pBrand}`,
          type: 'BRAND',
          title: prod.brand,
          subtitle: 'Brand',
          imageUrl: null,
          score: bScore
        });
      }
    }

    // Sort by descending score
    suggestions.sort((a, b) => b.score - a.score);

    // Remove score before sending
    return suggestions.map(({ score, ...rest }) => rest);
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
