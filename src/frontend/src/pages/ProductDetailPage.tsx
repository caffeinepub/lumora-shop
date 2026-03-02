import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useAddToCart, useProduct } from "@/hooks/useQueries";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Loader2,
  Minus,
  Package,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  SAMPLE_PRODUCTS,
  formatPrice,
  getCategoryColor,
  getCategoryLabel,
} from "@/lib/sampleData";

export function ProductDetailPage() {
  const { id } = useParams({ strict: false }) as { id?: string };
  const productId = id ? BigInt(id) : null;
  const { data: backendProduct, isLoading } = useProduct(productId);
  const addToCart = useAddToCart();
  const { identity, login } = useInternetIdentity();
  const [quantity, setQuantity] = useState(1);
  const [imageUrl, setImageUrl] = useState<string>("");

  // Fallback to sample data if no backend product
  const sampleProduct = SAMPLE_PRODUCTS.find((p) => p.id === productId);
  const product = backendProduct || sampleProduct;

  useEffect(() => {
    if (backendProduct) {
      try {
        const url = backendProduct.imageBlob.getDirectURL();
        setImageUrl(url);
      } catch {
        setImageUrl("");
      }
    } else if (sampleProduct) {
      setImageUrl(sampleProduct.imageUrl);
    }
  }, [backendProduct, sampleProduct]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!identity) {
      login();
      toast.info("Please sign in to add items to cart");
      return;
    }
    try {
      await addToCart.mutateAsync({
        productId: product.id,
        quantity: BigInt(quantity),
      });
      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Failed to add to cart");
    }
  };

  if (isLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-[3/4] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="font-display text-2xl font-bold mb-2">
          Product not found
        </h2>
        <p className="text-muted-foreground font-body mb-6">
          This product doesn&apos;t seem to exist.
        </p>
        <Link to="/shop">
          <Button className="gold-gradient text-white border-0 font-ui">
            Back to Shop
          </Button>
        </Link>
      </main>
    );
  }

  const { bg, text } = getCategoryColor(product.category);
  const stock = Number(product.stockQuantity);
  const isOutOfStock = stock === 0;
  const isLowStock = stock > 0 && stock <= 5;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Breadcrumb */}
      <nav className="mb-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground font-ui transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="rounded-2xl overflow-hidden bg-secondary border border-border shadow-warm-lg aspect-[3/4]">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-6xl opacity-20">🖼</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col"
        >
          <div className="mb-3">
            <Badge
              className={`${bg} ${text} border-0 font-ui text-xs font-medium`}
            >
              {getCategoryLabel(product.category)}
            </Badge>
          </div>

          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3 leading-tight">
            {product.name}
          </h1>

          <div className="text-3xl font-ui font-bold text-foreground mb-4">
            {formatPrice(product.priceCents)}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            <Package className="w-4 h-4 text-muted-foreground" />
            {isOutOfStock ? (
              <span className="text-sm font-ui font-medium text-destructive">
                Out of stock
              </span>
            ) : isLowStock ? (
              <span className="text-sm font-ui font-medium text-amber-600">
                Only {stock} left in stock
              </span>
            ) : (
              <span className="text-sm font-ui text-muted-foreground">
                In stock ({stock} available)
              </span>
            )}
          </div>

          <p className="text-muted-foreground font-body leading-relaxed mb-8">
            {product.description}
          </p>

          {/* Quantity + Add to Cart */}
          {!isOutOfStock && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-ui font-medium text-foreground mb-2">
                  Quantity
                </p>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-9 h-9 border-border"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="w-8 text-center font-ui font-semibold text-lg">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-9 h-9 border-border"
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    disabled={quantity >= stock}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              <Button
                onClick={handleAddToCart}
                disabled={addToCart.isPending}
                size="lg"
                className="w-full gold-gradient text-white border-0 hover:opacity-90 shadow-warm font-ui text-base gap-2"
              >
                {addToCart.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Adding to Cart...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    Add to Cart
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Divider */}
          <div className="mt-8 pt-8 border-t border-border">
            <h3 className="font-ui font-semibold text-sm text-foreground mb-3">
              Product Details
            </h3>
            <dl className="space-y-2">
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground font-body">Category</dt>
                <dd className="font-ui font-medium text-foreground">
                  {getCategoryLabel(product.category)}
                </dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground font-body">SKU</dt>
                <dd className="font-ui font-medium text-foreground">
                  LUM-{product.id.toString().padStart(4, "0")}
                </dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground font-body">
                  Stock Status
                </dt>
                <dd
                  className={`font-ui font-medium ${
                    isOutOfStock
                      ? "text-destructive"
                      : isLowStock
                        ? "text-amber-600"
                        : "text-green-700"
                  }`}
                >
                  {isOutOfStock
                    ? "Out of Stock"
                    : isLowStock
                      ? "Low Stock"
                      : "Available"}
                </dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
