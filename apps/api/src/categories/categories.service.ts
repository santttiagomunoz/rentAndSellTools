import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { generateUniqueSlug } from "../common/slug.util";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({ orderBy: { nombre: "asc" } });
  }

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException("Category not found");
    }
    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({ where: { slug } });
    if (!category) {
      throw new NotFoundException("Category not found");
    }
    return category;
  }

  async create(nombre: string) {
    const slug = await generateUniqueSlug(nombre, async (candidate) => {
      const found = await this.prisma.category.findUnique({
        where: { slug: candidate },
      });
      return Boolean(found);
    });

    return this.prisma.category.create({ data: { nombre, slug } });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Category not found");
    }

    const data: Prisma.CategoryUpdateInput = {};

    if (dto.nombre !== undefined && dto.nombre !== existing.nombre) {
      data.nombre = dto.nombre;
      data.slug = await generateUniqueSlug(dto.nombre, async (candidate) => {
        const found = await this.prisma.category.findUnique({
          where: { slug: candidate },
        });
        return Boolean(found && found.id !== id);
      });
    }

    return this.prisma.category.update({ where: { id }, data });
  }

  async remove(id: string) {
    const existing = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!existing) {
      throw new NotFoundException("Category not found");
    }

    if (existing._count.products > 0) {
      throw new ConflictException("Category has products");
    }

    await this.prisma.category.delete({ where: { id } });
    return { id, deleted: true };
  }
}
