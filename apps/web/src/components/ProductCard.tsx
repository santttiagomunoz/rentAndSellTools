import { Link } from "react-router-dom";
import { formatCurrency } from "../lib/format";
import type { Product } from "../lib/types";
import { ProductImage } from "./ProductImage";
import { StockBadge } from "./StockBadge";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images?.[0]?.url;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition hover:border-amber-500/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-800">
        <ProductImage
          src={image}
          alt={product.nombre}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-amber-300">
          {product.category?.nombre ?? "Uncategorized"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-slate-100 group-hover:text-amber-300">
          {product.nombre}
        </h3>
        <p className="line-clamp-2 text-sm text-slate-400">
          {product.descripcionCorta}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="text-lg font-semibold text-amber-400">
            {formatCurrency(product.precio)}
          </span>
          <StockBadge stock={product.stock} />
        </div>
      </div>
    </Link>
  );
}
