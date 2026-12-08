import type { ProductAttributes } from "@rat/shared";

export interface Category {
  id: string;
  nombre: string;
  slug: string;
}

export interface ProductImage {
  id: string;
  url: string;
  orden: number;
}

export interface Product {
  id: string;
  nombre: string;
  slug: string;
  descripcionCorta: string;
  descripcionLarga: string;
  precio: number;
  stock: number;
  activo: boolean;
  attributes: ProductAttributes;
  category: Category;
  images: ProductImage[];
  createdAt: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type SortOption =
  | "recientes"
  | "precio_asc"
  | "precio_desc"
  | "nombre_asc"
  | "nombre_desc";

export interface BasicSearchParams {
  q?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export interface AdvancedSearchParams extends BasicSearchParams {
  priceMin?: number;
  priceMax?: number;
  stockMin?: number;
  inStock?: boolean;
  attrs?: Record<string, string>;
  sort?: SortOption;
}

export interface User {
  id: string;
  email: string;
  nombre: string;
  rol: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface CartItem {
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
  items: CartItem[];
  total: number;
  itemCount: number;
}
