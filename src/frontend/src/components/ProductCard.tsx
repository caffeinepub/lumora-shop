import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useAddToCart } from "@/hooks/useQueries";
import {
  type SampleProduct,
  formatPrice,
  getCategoryColor,
  getCategoryLabel,
} from "@/lib/sampleData";
import { Link } from "@tanstack/react-router";
import { Loader2, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Product } from "../backend";

type DisplayProduct = Product | SampleProduct;

function isSampleProduct(p: DisplayProduct): p is SampleProduct {
  return "imageUrl" in p;
}

function getImageSrc(product: DisplayProduct): string {
  if (isSampleProduct(product)) return product.imageUrl;
  try {
    return product.imageBlob.getDirectURL();
  } catch {
    return "";
  }
}

interface ProductCardProps {
  product: DisplayProduct;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const addToCart = useAddToCart();
  const { identity, login } = useInternetIdentity();
  const { bg, text } = getCategoryColor(product.category);
  const imageSrc = getImageSrc(product);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!identity) {
      login();
      toast.info("Please sign in to add items to cart");
      return;
    }

    try {
      await addToCart.mutateAsync({
        productId: product.id,
        quantity: BigInt(1),
      });
      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Failed to add to cart");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link
        to="/product/$id"
        params={{ id: product.id.toString() }}
        className="block group"
      >
        <div className="card-hover bg-card rounded-2xl overflow-hidden border border-border shadow-warm">
          {/* Image */}
          <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-secondary">
                <div className="text-4xl opacity-20">🖼</div>
              </div>
            )}
            <div className="absolute top-3 left-3">
              <Badge
                className={`${bg} ${text} border-0 font-ui text-xs font-medium`}
              >
                {getCategoryLabel(product.category)}
              </Badge>
            </div>
            {Number(product.stockQuantity) === 0 && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <span className="font-ui text-sm font-medium text-muted-foreground">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-4">
            <h3 className="font-display text-base font-semibold text-foreground leading-snug mb-1 line-clamp-2">
              {product.name}
            </h3>
            <p className="text-xs text-muted-foreground font-body line-clamp-2 mb-3">
              {product.description}
            </p>
            <div className="flex items-center justify-between">
              <span className="font-ui text-lg font-bold text-foreground">
                {formatPrice(product.priceCents)}
              </span>
              <Button
                size="sm"
                onClick={handleAddToCart}
                disabled={
                  addToCart.isPending || Number(product.stockQuantity) === 0
                }
                className="font-ui gold-gradient text-white border-0 hover:opacity-90 shadow-warm text-xs"
              >
                {addToCart.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <>
                    <ShoppingCart className="w-3 h-3 mr-1" />
                    Add
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
