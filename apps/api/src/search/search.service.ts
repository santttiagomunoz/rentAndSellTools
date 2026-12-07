import { BadRequestException, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import {
  AdvancedSearchDto,
  AdvancedSearchSort,
} from "./dto/advanced-search.dto";
import { BasicSearchDto } from "./dto/basic-search.dto";

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 100;

const productInclude = {
  category: { select: { id: true, nombre: true, slug: true } },
  images: { orderBy: { orden: "asc" } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async basicSearch(dto: BasicSearchDto) {
    const { page, pageSize } = this.resolvePagination(dto);

    const where: Prisma.ProductWhereInput = { activo: true };

    if (dto.categoryId) {
      where.categoryId = dto.categoryId;
    }

    if (dto.q) {
      where.OR = [
        { nombre: { contains: dto.q, mode: "insensitive" } },
        { descripcionCorta: { contains: dto.q, mode: "insensitive" } },
      ];
    }

    return this.runQuery(where, { createdAt: "desc" }, page, pageSize);
  }

  async advancedSearch(dto: AdvancedSearchDto) {
    const { page, pageSize } = this.resolvePagination(dto);

    const where: Prisma.ProductWhereInput = { activo: true };
    const andConditions: Prisma.ProductWhereInput[] = [];

    if (dto.q) {
      andConditions.push({
        OR: [
          { nombre: { contains: dto.q, mode: "insensitive" } },
          { descripcionCorta: { contains: dto.q, mode: "insensitive" } },
        ],
      });
    }

    if (dto.categoryId) {
      where.categoryId = dto.categoryId;
    }

    const priceFilter: Prisma.DecimalFilter = {};
    if (dto.priceMin !== undefined) {
      priceFilter.gte = dto.priceMin;
    }
    if (dto.priceMax !== undefined) {
      priceFilter.lte = dto.priceMax;
    }
    if (Object.keys(priceFilter).length > 0) {
      where.precio = priceFilter;
    }

    const stockFilter: Prisma.IntFilter = {};
    if (dto.stockMin !== undefined) {
      stockFilter.gte = dto.stockMin;
    }
    if (dto.inStock === true) {
      stockFilter.gt = 0;
    }
    if (Object.keys(stockFilter).length > 0) {
      where.stock = stockFilter;
    }

    if (dto.attrs !== undefined) {
      const attributeFilters = this.buildAttributeFilters(dto.attrs);
      andConditions.push(...attributeFilters);
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    return this.runQuery(
      where,
      this.buildOrderBy(dto.sort),
      page,
      pageSize,
    );
  }

  private buildAttributeFilters(attrs: string): Prisma.ProductWhereInput[] {
    let parsed: unknown;
    try {
      parsed = JSON.parse(attrs);
    } catch {
      throw new BadRequestException("attrs must be a JSON object");
    }

    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      throw new BadRequestException("attrs must be a JSON object");
    }

    return Object.entries(parsed as Record<string, unknown>).map(
      ([key, value]) => ({
        attributes: {
          path: [key],
          equals: value as Prisma.InputJsonValue,
        },
      }),
    );
  }

  private buildOrderBy(
    sort: AdvancedSearchSort | undefined,
  ): Prisma.ProductOrderByWithRelationInput {
    switch (sort) {
      case "precio_asc":
        return { precio: "asc" };
      case "precio_desc":
        return { precio: "desc" };
      case "nombre_asc":
        return { nombre: "asc" };
      case "nombre_desc":
        return { nombre: "desc" };
      case "recientes":
      default:
        return { createdAt: "desc" };
    }
  }

  private resolvePagination(dto: BasicSearchDto): {
    page: number;
    pageSize: number;
  } {
    const page = dto.page ?? 1;
    const pageSize = Math.min(dto.pageSize ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
    return { page, pageSize };
  }

  private async runQuery(
    where: Prisma.ProductWhereInput,
    orderBy: Prisma.ProductOrderByWithRelationInput,
    page: number,
    pageSize: number,
  ) {
    const [total, products] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy,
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

  private toResponse(product: ProductWithRelations) {
    return {
      ...product,
      precio: Number(product.precio),
      images: [...product.images].sort((a, b) => a.orden - b.orden),
    };
  }
}
