export enum Role {
  CLIENTE = 'CLIENTE',
  ADMIN = 'ADMIN',
}

export enum OrderStatus {
  PENDIENTE = 'PENDIENTE',
  PAGADA = 'PAGADA',
  ENVIADA = 'ENVIADA',
  CANCELADA = 'CANCELADA',
}

export interface ProductAttributes {
  [key: string]: string | number | boolean;
}

export interface ProductImageDTO {
  id: string;
  url: string;
  orden: number;
}

export interface ProductDTO {
  id: string;
  nombre: string;
  slug: string;
  descripcionCorta: string;
  descripcionLarga: string;
  precio: number;
  stock: number;
  activo: boolean;
  attributes: ProductAttributes;
  categoryId: string;
  images?: ProductImageDTO[];
}

export interface CartItemDTO {
  productId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

export interface CartDTO {
  items: CartItemDTO[];
  total: number;
}
