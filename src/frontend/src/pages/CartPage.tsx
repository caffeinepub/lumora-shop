import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useCart,
  useCreateCheckoutSession,
  useIsStripeConfigured,
  useProducts,
  useRemoveFromCart,
  useUpdateCartItem,
} from "@/hooks/useQueries";
import { SAMPLE_PRODUCTS, formatPrice } from "@/lib/sampleData";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import type { Product } from "../backend";

function getProductById(
  id: bigint,
  products: Product[] | undefined,
): Product | (typeof SAMPLE_PRODUCTS)[0] | undefined {
  const backend = products?.find((p) => p.id === id);
  if (backend) return backend;
  return SAMPLE_PRODUCTS.find((p) => p.id === id);
}

function getProductImage(
  product: Product | (typeof SAMPLE_PRODUCTS)[0] | undefined,
): string {
  if (!product) return "";
  if ("imageUrl" in product) return product.imageUrl;
  try {
    return product.imageBlob.getDirectURL();
  } catch {
    return "";
  }
}

export function CartPage() {
  const { identity, login } = useInternetIdentity();
  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: products } = useProducts();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const createCheckout = useCreateCheckoutSession();
  const { data: stripeConfigured } = useIsStripeConfigured();

  const cartItems = cart ?? [];

  const handleUpdateQuantity = async (productId: bigint, newQty: number) => {
    if (!identity) {
      login();
      return;
    }
    if (newQty <= 0) {
      await handleRemove(productId);
      return;
    }
    try {
      await updateItem.mutateAsync({ productId, quantity: BigInt(newQty) });
    } catch {
      toast.error("Failed to update quantity");
    }
  };

  const handleRemove = async (productId: bigint) => {
    if (!identity) {
      login();
      return;
    }
    try {
      await removeItem.mutateAsync(productId);
      toast.success("Item removed from cart");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  const handleCheckout = async () => {
    if (!identity) {
      login();
      toast.info("Please sign in to checkout");
      return;
    }

    if (!stripeConfigured) {
      toast.error("Payment processing is not configured yet");
      return;
    }

    const items = cartItems.map((ci) => {
      const product = getProductById(ci.productId, products);
      return {
        productName: product?.name ?? "Product",
        productDescription: product?.description ?? "",
        priceInCents: product?.priceCents ?? BigInt(0),
        quantity: ci.quantity,
        currency: "npr",
      };
    });

    const successUrl = `${window.location.origin}/order-success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${window.location.origin}/cart`;

    try {
      const url = await createCheckout.mutateAsync({
        items,
        successUrl,
        cancelUrl,
      });
      window.location.href = url;
    } catch {
      toast.error("Failed to start checkout. Please try again.");
    }
  };

  // Calculate total
  const total = cartItems.reduce((acc, ci) => {
    const product = getProductById(ci.productId, products);
    const price = product ? Number(product.priceCents) : 0;
    return acc + price * Number(ci.quantity);
  }, 0);

  if (!identity) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <h2 className="font-display text-2xl font-bold mb-2">
          Sign in to view your cart
        </h2>
        <p className="text-muted-foreground font-body mb-6">
          You need to be signed in to access your cart.
        </p>
        <Button
          onClick={login}
          className="gold-gradient text-white border-0 font-ui gap-2"
        >
          Sign In to Continue
        </Button>
      </main>
    );
  }

  if (cartLoading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="space-y-4">
          {["s1", "s2", "s3"].map((sk) => (
            <div
              key={sk}
              className="h-24 rounded-xl bg-secondary animate-pulse"
            />
          ))}
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-40" />
          <h2 className="font-display text-2xl font-bold mb-2">
            Your cart is empty
          </h2>
          <p className="text-muted-foreground font-body mb-6">
            Discover our beautiful collection and add some pieces you love.
          </p>
          <Link to="/shop">
            <Button className="gold-gradient text-white border-0 font-ui gap-2">
              Browse Collection <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold mb-8 text-foreground">
          Your Cart
          <span className="ml-2 text-xl text-muted-foreground font-ui font-normal">
            ({cartItems.length} {cartItems.length === 1 ? "item" : "items"})
          </span>
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cartItems.map((ci) => {
              const product = getProductById(ci.productId, products);
              const imageSrc = getProductImage(product);
              const itemTotal = product
                ? Number(product.priceCents) * Number(ci.quantity)
                : 0;

              return (
                <motion.div
                  key={ci.productId.toString()}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex gap-4 bg-card rounded-2xl border border-border p-4 shadow-warm"
                >
                  {/* Image */}
                  <Link
                    to="/product/$id"
                    params={{ id: ci.productId.toString() }}
                    className="flex-shrink-0"
                  >
                    <div className="w-20 h-24 rounded-lg overflow-hidden bg-secondary">
                      {imageSrc ? (
                        <img
                          src={imageSrc}
                          alt={product?.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl opacity-20">
                          🖼
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to="/product/$id"
                      params={{ id: ci.productId.toString() }}
                    >
                      <h3 className="font-display font-semibold text-foreground leading-snug hover:text-gold transition-colors line-clamp-2">
                        {product?.name ?? "Loading..."}
                      </h3>
                    </Link>
                    <p className="text-sm text-muted-foreground font-ui mt-0.5">
                      {formatPrice(product?.priceCents ?? 0)} each
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity controls */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="w-7 h-7 border-border"
                          onClick={() =>
                            handleUpdateQuantity(
                              ci.productId,
                              Number(ci.quantity) - 1,
                            )
                          }
                          disabled={
                            updateItem.isPending || removeItem.isPending
                          }
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-6 text-center text-sm font-ui font-semibold">
                          {Number(ci.quantity)}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="w-7 h-7 border-border"
                          onClick={() =>
                            handleUpdateQuantity(
                              ci.productId,
                              Number(ci.quantity) + 1,
                            )
                          }
                          disabled={updateItem.isPending}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-ui font-bold text-foreground">
                          {formatPrice(itemTotal)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemove(ci.productId)}
                          disabled={removeItem.isPending}
                        >
                          {removeItem.isPending ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-warm sticky top-24">
            <h2 className="font-display text-xl font-bold mb-4">
              Order Summary
            </h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm font-body">
                <span className="text-muted-foreground">
                  Subtotal ({cartItems.length} items)
                </span>
                <span className="text-foreground font-medium">
                  {formatPrice(total)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-body">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-700 font-medium">Free</span>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex justify-between font-ui font-bold text-lg mb-6">
              <span>Total</span>
              <span className="text-gold">{formatPrice(total)}</span>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={createCheckout.isPending || cartItems.length === 0}
              className="w-full gold-gradient text-white border-0 hover:opacity-90 shadow-warm font-ui text-base gap-2 h-12"
            >
              {createCheckout.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            {!stripeConfigured && (
              <p className="text-xs text-muted-foreground text-center mt-3 font-body">
                Payment not configured yet. Contact the admin.
              </p>
            )}

            <div className="mt-4 text-center">
              <Link
                to="/shop"
                className="text-sm text-muted-foreground hover:text-foreground font-ui transition-colors"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
