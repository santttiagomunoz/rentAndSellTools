import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ImageLightbox } from "../components/ImageLightbox";
import { ProductImage } from "../components/ProductImage";
import { StockBadge } from "../components/StockBadge";
import { useAuth } from "../context/AuthContext";
import { useProduct } from "../hooks/useCatalog";
import { useAddToCart } from "../hooks/useCart";
import { ApiError } from "../lib/api";
import { formatCurrency } from "../lib/format";

const DESCRIPTION_CLAMP_THRESHOLD = 160;

function DetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="h-4 w-32 animate-pulse rounded bg-slate-800" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-slate-800" />
          <div className="flex gap-3">
            <div className="h-20 w-28 animate-pulse rounded-lg bg-slate-800" />
            <div className="h-20 w-28 animate-pulse rounded-lg bg-slate-800" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-slate-800" />
          <div className="h-6 w-32 animate-pulse rounded bg-slate-800" />
          <div className="h-4 w-full animate-pulse rounded bg-slate-800" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-slate-800" />
          <div className="h-24 w-full animate-pulse rounded-lg bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const productQuery = useProduct(slug);
  const { isAuthenticated } = useAuth();
  const addToCart = useAddToCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeImage, setActiveImage] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [cartMessage, setCartMessage] = useState<string | null>(null);

  const product = productQuery.data;

  const gallery = useMemo(() => {
    const images = product?.images ?? [];
    return [...images].sort((a, b) => a.orden - b.orden);
  }, [product]);

  useEffect(() => {
    setActiveImage(0);
    setExpanded(false);
    setCartMessage(null);
  }, [product?.id]);

  const handleAddToCart = () => {
    if (!product) {
      return;
    }
    if (!isAuthenticated) {
      const redirect = encodeURIComponent(
        `${location.pathname}${location.search}`,
      );
      navigate(`/login?redirect=${redirect}`);
      return;
    }
    setCartMessage(null);
    addToCart.mutate(
      { productId: product.id, cantidad: 1 },
      {
        onSuccess: () => setCartMessage("Added to cart"),
        onError: (error) =>
          setCartMessage(
            error instanceof Error ? error.message : "Could not add to cart.",
          ),
      },
    );
  };

  if (productQuery.isLoading) {
    return <DetailSkeleton />;
  }

  if (productQuery.isError || !product) {
    const notFound =
      !product ||
      (productQuery.error instanceof ApiError &&
        productQuery.error.status === 404);

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-sm font-medium uppercase tracking-widest text-amber-400">
          {notFound ? "404" : "Error"}
        </p>
        <h1 className="mt-2 text-2xl font-bold">
          {notFound ? "Product not found" : "Could not load product"}
        </h1>
        <p className="mt-2 text-slate-400">
          {notFound
            ? "This product may have been removed or the link is incorrect."
            : productQuery.error instanceof Error
              ? productQuery.error.message
              : "Something went wrong. Please try again."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!notFound && (
            <button
              type="button"
              onClick={() => {
                void productQuery.refetch();
              }}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Try again
            </button>
          )}
          <Link
            to="/"
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Back to catalog
          </Link>
        </div>
      </div>
    );
  }

  const currentImage = gallery[activeImage] ?? gallery[0];
  const canExpand = product.descripcionLarga.length > DESCRIPTION_CLAMP_THRESHOLD;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-slate-400 transition hover:text-amber-300"
      >
        &larr; Back to catalog
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <section>
          <button
            type="button"
            onClick={() => currentImage && setLightboxOpen(true)}
            aria-label="Enlarge image"
            className="block w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <ProductImage
              src={currentImage?.url}
              alt={product.nombre}
              loading="eager"
              className="aspect-[4/3] w-full object-cover"
            />
          </button>

          {gallery.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {gallery.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={index === activeImage}
                  className={`h-20 w-28 shrink-0 overflow-hidden rounded-lg border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    index === activeImage
                      ? "border-amber-400"
                      : "border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <ProductImage
                    src={image.url}
                    alt={`${product.nombre} thumbnail ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-5">
          <div className="space-y-2">
            <Link
              to={`/?categoryId=${product.category.id}`}
              className="text-sm font-medium text-amber-400 transition hover:text-amber-300"
            >
              {product.category.nombre}
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">
              {product.nombre}
            </h1>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl font-semibold text-amber-400">
                {formatCurrency(product.precio)}
              </span>
              <StockBadge stock={product.stock} />
            </div>
          </div>

          <p className="text-slate-300">{product.descripcionCorta}</p>

          <div>
            <p
              className={`whitespace-pre-line text-sm leading-relaxed text-slate-400 ${
                expanded ? "" : "line-clamp-4"
              }`}
            >
              {product.descripcionLarga}
            </p>
            {canExpand && (
              <button
                type="button"
                onClick={() => setExpanded((current) => !current)}
                aria-expanded={expanded}
                className="mt-2 text-sm font-medium text-amber-400 transition hover:text-amber-300"
              >
                {expanded ? "Read less" : "Read more"}
              </button>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock <= 0 || addToCart.isPending}
              className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {product.stock <= 0
                ? "Out of stock"
                : addToCart.isPending
                  ? "Adding…"
                  : "Add to cart"}
            </button>
            {cartMessage && (
              <p role="status" className="mt-2 text-sm text-amber-300">
                {cartMessage}
              </p>
            )}
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Attributes
            </h2>
            {Object.keys(product.attributes ?? {}).length === 0 ? (
              <p className="text-sm text-slate-500">No attributes listed.</p>
            ) : (
              <dl className="overflow-hidden rounded-lg border border-slate-800">
                {Object.entries(product.attributes).map(([key, value], index) => (
                  <div
                    key={key}
                    className={`flex items-center justify-between gap-4 px-4 py-2 text-sm ${
                      index % 2 === 0 ? "bg-slate-900" : "bg-slate-900/50"
                    }`}
                  >
                    <dt className="capitalize text-slate-400">{key}</dt>
                    <dd className="font-medium text-slate-200">
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      </div>

      {lightboxOpen && currentImage && (
        <ImageLightbox
          src={currentImage.url}
          alt={product.nombre}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
