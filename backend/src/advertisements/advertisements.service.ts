import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAdvertisementDto, UpdateAdvertisementDto } from './dto/advertisement.dto';

@Injectable()
export class AdvertisementsService {
  constructor(private prisma: PrismaService) {}

  async findAllActive() {
    return this.prisma.advertisement.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.advertisement.findMany({
      orderBy: { order: 'asc' },
    });
  }

  async create(dto: CreateAdvertisementDto) {
    return this.prisma.advertisement.create({
      data: dto,
    });
  }

  async update(id: string, dto: UpdateAdvertisementDto) {
    const exists = await this.prisma.advertisement.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Advertisement not found');
    return this.prisma.advertisement.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.advertisement.delete({
      where: { id },
    });
  }
}
