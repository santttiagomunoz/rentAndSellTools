import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Cart, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

const cartInclude = {
  items: {
    include: {
      product: {
        include: {
          images: { orderBy: { orden: "asc" }, take: 1 },
        },
      },
    },
  },
} satisfies Prisma.CartInclude;

type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

export interface CartItemResponse {
  productId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
  stock: number;
  activo: boolean;
  imageUrl: string | null;
}

export interface CartResponse {
  id: string;
  items: CartItemResponse[];
  total: number;
  itemCount: number;
}

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateCart(userId: string): Promise<Cart> {
    return this.prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async getCart(userId: string): Promise<CartResponse> {
    const cart = await this.getOrCreateCart(userId);
    return this.toResponse(cart.id);
  }

  async addItem(userId: string, dto: AddCartItemDto): Promise<CartResponse> {
    const cart = await this.getOrCreateCart(userId);
    const product = await this.findAvailableProduct(dto.productId);

    const existing = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: { cartId: cart.id, productId: product.id },
      },
    });

    const resultingQuantity = (existing?.cantidad ?? 0) + dto.cantidad;
    this.assertStock(product.nombre, resultingQuantity, product.stock);

    await this.prisma.cartItem.upsert({
      where: {
        cartId_productId: { cartId: cart.id, productId: product.id },
      },
      update: { cantidad: { increment: dto.cantidad } },
      create: {
        cartId: cart.id,
        productId: product.id,
        cantidad: dto.cantidad,
      },
    });

    return this.toResponse(cart.id);
  }

  async updateItem(
    userId: string,
    productId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponse> {
    const cart = await this.getOrCreateCart(userId);

    const existing = await this.prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });
    if (!existing) {
      throw new NotFoundException("Cart item not found");
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    this.assertStock(product.nombre, dto.cantidad, product.stock);

    await this.prisma.cartItem.update({
      where: { cartId_productId: { cartId: cart.id, productId } },
      data: { cantidad: dto.cantidad },
    });

    return this.toResponse(cart.id);
  }

  async removeItem(userId: string, productId: string): Promise<CartResponse> {
    const cart = await this.getOrCreateCart(userId);

    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id, productId },
    });

    return this.toResponse(cart.id);
  }

  async clear(userId: string): Promise<CartResponse> {
    const cart = await this.getOrCreateCart(userId);

    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    return this.toResponse(cart.id);
  }

  private async findAvailableProduct(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    if (!product.activo) {
      throw new BadRequestException("Product is not available");
    }
    return product;
  }

  private assertStock(
    nombre: string,
    requestedQuantity: number,
    stock: number,
  ): void {
    if (requestedQuantity > stock) {
      throw new BadRequestException(`Not enough stock for ${nombre}`);
    }
  }

  private async toResponse(cartId: string): Promise<CartResponse> {
    const cart = await this.prisma.cart.findUniqueOrThrow({
      where: { id: cartId },
      include: cartInclude,
    });
    return this.mapCart(cart);
  }

  private mapCart(cart: CartWithItems): CartResponse {
    const items = [...cart.items]
      .sort((a, b) => a.product.nombre.localeCompare(b.product.nombre))
      .map((item) => {
        const precioUnitario = Number(item.product.precio);
        return {
          productId: item.productId,
          nombre: item.product.nombre,
          precioUnitario,
          cantidad: item.cantidad,
          subtotal: this.round2(precioUnitario * item.cantidad),
          stock: item.product.stock,
          activo: item.product.activo,
          imageUrl: item.product.images[0]?.url ?? null,
        } satisfies CartItemResponse;
      });

    const total = this.round2(
      items.reduce((sum, item) => sum + item.subtotal, 0),
    );
    const itemCount = items.reduce((sum, item) => sum + item.cantidad, 0);

    return { id: cart.id, items, total, itemCount };
  }

  private round2(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
