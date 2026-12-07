interface StockBadgeProps {
  stock: number;
  className?: string;
}

export function StockBadge({ stock, className = "" }: StockBadgeProps) {
  const inStock = stock > 0;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        inStock
          ? "bg-emerald-500/10 text-emerald-300"
          : "bg-rose-500/10 text-rose-300"
      } ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          inStock ? "bg-emerald-400" : "bg-rose-400"
        }`}
        aria-hidden="true"
      />
      {inStock ? `In stock (${stock})` : "Out of stock"}
    </span>
  );
}
