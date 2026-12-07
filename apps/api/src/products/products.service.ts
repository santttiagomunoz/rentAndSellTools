import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { generateUniqueSlug } from "../common/slug.util";
import { PrismaService } from "../prisma/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { QueryProductsDto } from "./dto/query-products.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

const productInclude = {
  category: { select: { id: true, nombre: true, slug: true } },
  images: true,
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryProductsDto) {
    const page = query.page ?? 1;
    const pageSize = Math.min(query.pageSize ?? 12, 100);

    const where: Prisma.ProductWhereInput = { activo: true };
    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }
    if (query.q) {
      where.nombre = { contains: query.q, mode: "insensitive" };
    }

    const [total, products] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      data: products.map((product) => this.toResponse(product)),
      total,
      page,
      pageSize,
    };
  }

  async findOne(idOrSlug: string) {
    const where: Prisma.ProductWhereInput = UUID_REGEX.test(idOrSlug)
      ? { id: idOrSlug }
      : { slug: idOrSlug };

    const product = await this.prisma.product.findFirst({
      where: { ...where, activo: true },
      include: productInclude,
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    return this.toResponse(product);
  }

  async create(dto: CreateProductDto) {
    await this.assertCategoryExists(dto.categoryId);

    const slug = await generateUniqueSlug(dto.nombre, async (candidate) => {
      const found = await this.prisma.product.findUnique({
        where: { slug: candidate },
      });
      return Boolean(found);
    });

    const product = await this.prisma.product.create({
      data: {
        nombre: dto.nombre,
        slug,
        descripcionCorta: dto.descripcionCorta,
        descripcionLarga: dto.descripcionLarga,
        precio: dto.precio,
        stock: dto.stock,
        activo: dto.activo ?? true,
        attributes: (dto.attributes ?? {}) as Prisma.InputJsonValue,
        categoryId: dto.categoryId,
        images: dto.images?.length
          ? {
              create: dto.images.map((image, index) => ({
                url: image.url,
                orden: image.orden ?? index,
              })),
            }
          : undefined,
      },
      include: productInclude,
    });

    return this.toResponse(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Product not found");
    }

    const data: Prisma.ProductUpdateInput = {};

    if (dto.nombre !== undefined && dto.nombre !== existing.nombre) {
      data.nombre = dto.nombre;
      data.slug = await generateUniqueSlug(dto.nombre, async (candidate) => {
        const found = await this.prisma.product.findUnique({
          where: { slug: candidate },
        });
        return Boolean(found && found.id !== id);
      });
    }

    if (dto.descripcionCorta !== undefined) {
      data.descripcionCorta = dto.descripcionCorta;
    }
    if (dto.descripcionLarga !== undefined) {
      data.descripcionLarga = dto.descripcionLarga;
    }
    if (dto.precio !== undefined) {
      data.precio = dto.precio;
    }
    if (dto.stock !== undefined) {
      data.stock = dto.stock;
    }
    if (dto.activo !== undefined) {
      data.activo = dto.activo;
    }
    if (dto.attributes !== undefined) {
      data.attributes = dto.attributes as Prisma.InputJsonValue;
    }
    if (dto.categoryId !== undefined && dto.categoryId !== existing.categoryId) {
      await this.assertCategoryExists(dto.categoryId);
      data.category = { connect: { id: dto.categoryId } };
    }

    if (dto.images !== undefined) {
      const updated = await this.prisma.$transaction(async (tx) => {
        await tx.productImage.deleteMany({ where: { productId: id } });
        return tx.product.update({
          where: { id },
          data: {
            ...data,
            images: {
              create: dto.images!.map((image, index) => ({
                url: image.url,
                orden: image.orden ?? index,
              })),
            },
          },
          include: productInclude,
        });
      });
      return this.toResponse(updated);
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data,
      include: productInclude,
    });
    return this.toResponse(updated);
  }

  async softDelete(id: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException("Product not found");
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: { activo: false },
      include: productInclude,
    });

    return this.toResponse(product);
  }

  private async assertCategoryExists(categoryId: string): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException("Category not found");
    }
  }

  private toResponse(product: ProductWithRelations) {
    return {
      ...product,
      precio: Number(product.precio),
      images: [...product.images].sort((a, b) => a.orden - b.orden),
    };
  }
}
