import { Link } from "react-router-dom";
import { ProductImage } from "../components/ProductImage";
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "../hooks/useCart";
import { formatCurrency } from "../lib/format";

function CartSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="flex animate-pulse gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
        >
          <div className="h-24 w-24 shrink-0 rounded-lg bg-slate-800" />
          <div className="flex-1 space-y-3 py-1">
            <div className="h-4 w-2/3 rounded bg-slate-800" />
            <div className="h-4 w-1/3 rounded bg-slate-800" />
            <div className="h-8 w-32 rounded bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CartPage() {
  const cartQuery = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const cart = cartQuery.data;

  if (cartQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Your cart</h1>
        <CartSkeleton />
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold">Could not load your cart</h1>
        <p className="mt-2 text-slate-400">
          {cartQuery.error instanceof Error
            ? cartQuery.error.message
            : "Something went wrong. Please try again."}
        </p>
        <button
          type="button"
          onClick={() => {
            void cartQuery.refetch();
          }}
          className="mt-6 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          Try again
        </button>
      </div>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-slate-500">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </div>
        <h1 className="mt-4 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-slate-400">
          Browse the catalog and add the tools you need.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          Back to catalog
        </Link>
      </div>
    );
  }

  const itemCount = cart?.itemCount ?? 0;
  const total = cart?.total ?? 0;
  const isClearing = clearCart.isPending;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-amber-400">
            Cart
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Your cart</h1>
          <p className="mt-1 text-sm text-slate-400">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => clearCart.mutate(undefined)}
          disabled={isClearing}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isClearing ? "Clearing…" : "Clear cart"}
        </button>
      </div>

      <ul className="space-y-4">
        {items.map((item) => {
          const atStockLimit = item.cantidad >= item.stock;
          const isUpdatingThisItem =
            updateItem.isPending &&
            updateItem.variables?.productId === item.productId;
          const isRemovingThisItem =
            removeItem.isPending && removeItem.variables === item.productId;
          const isBusy = isUpdatingThisItem || isRemovingThisItem;

          return (
            <li
              key={item.productId}
              className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center"
            >
              <ProductImage
                src={item.imageUrl}
                alt={item.nombre}
                className="h-24 w-24 shrink-0 rounded-lg object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-slate-100">
                  {item.nombre}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {formatCurrency(item.precioUnitario)} each
                </p>
                {!item.activo && (
                  <p className="mt-1 text-sm text-rose-400">
                    This product is no longer available.
                  </p>
                )}
                {atStockLimit && item.activo && (
                  <p className="mt-1 text-xs text-amber-300">
                    Maximum available stock reached.
                  </p>
                )}

                <div className="mt-3 flex items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-slate-700">
                    <button
                      type="button"
                      onClick={() =>
                        updateItem.mutate({
                          productId: item.productId,
                          cantidad: item.cantidad - 1,
                        })
                      }
                      disabled={isBusy || item.cantidad <= 1}
                      aria-label={`Decrease quantity of ${item.nombre}`}
                      className="flex h-9 w-9 items-center justify-center text-lg font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      &minus;
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums">
                      {item.cantidad}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateItem.mutate({
                          productId: item.productId,
                          cantidad: item.cantidad + 1,
                        })
                      }
                      disabled={isBusy || atStockLimit || !item.activo}
                      aria-label={`Increase quantity of ${item.nombre}`}
                      className="flex h-9 w-9 items-center justify-center text-lg font-semibold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem.mutate(item.productId)}
                    disabled={isBusy}
                    className="text-sm font-medium text-slate-400 transition hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isRemovingThisItem ? "Removing…" : "Remove"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
                <span className="text-sm text-slate-400 sm:hidden">
                  Subtotal
                </span>
                <span className="text-lg font-semibold text-amber-400">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>
            Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
          </span>
          <span className="text-base font-semibold text-amber-400">
            {formatCurrency(total)}
          </span>
        </div>

        <div className="mt-4">
          <button
            type="button"
            disabled
            title="Checkout available in a later module"
            className="inline-flex w-full items-center justify-center rounded-lg bg-amber-500/40 px-4 py-3 text-sm font-semibold text-slate-950/70"
          >
            Checkout
          </button>
          <p className="mt-2 text-center text-xs text-slate-500">
            Checkout is available in a later module.
          </p>
        </div>
      </div>
    </div>
  );
}
