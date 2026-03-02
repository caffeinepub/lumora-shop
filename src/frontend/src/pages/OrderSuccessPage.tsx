import { Button } from "@/components/ui/button";
import { usePlaceOrder, useStripeSessionStatus } from "@/hooks/useQueries";
import { Link, useSearch } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Package,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type OrderState = "pending" | "processing" | "success" | "error";

export function OrderSuccessPage() {
  const search = useSearch({ strict: false }) as Record<string, string>;
  const sessionId = search.session_id ?? null;
  const [orderState, setOrderState] = useState<OrderState>("pending");
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const hasPlacedOrder = useRef(false);

  const { data: sessionStatus } = useStripeSessionStatus(sessionId);
  const placeOrder = usePlaceOrder();

  useEffect(() => {
    if (!sessionStatus || hasPlacedOrder.current) return;

    if (sessionStatus.__kind__ === "completed") {
      hasPlacedOrder.current = true;
      setOrderState("processing");

      placeOrder
        .mutateAsync()
        .then((id) => {
          setOrderId(id);
          setOrderState("success");
        })
        .catch((err) => {
          console.error(err);
          setErrorMessage(
            "Failed to record your order. Please contact support.",
          );
          setOrderState("error");
        });
    } else if (sessionStatus.__kind__ === "failed") {
      setErrorMessage(
        sessionStatus.failed.error || "Payment was not completed.",
      );
      setOrderState("error");
    }
  }, [sessionStatus, placeOrder]);

  if (!sessionId) {
    return (
      <main className="max-w-xl mx-auto px-4 py-24 text-center">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">Invalid Order</h2>
        <p className="text-muted-foreground font-body mb-6">
          No session ID found. Please contact support.
        </p>
        <Link to="/">
          <Button className="gold-gradient text-white border-0 font-ui">
            Back to Home
          </Button>
        </Link>
      </main>
    );
  }

  if (orderState === "pending" || orderState === "processing") {
    return (
      <main className="max-w-xl mx-auto px-4 py-24 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            repeat: Number.POSITIVE_INFINITY,
            duration: 1.5,
            ease: "linear",
          }}
          className="w-12 h-12 mx-auto mb-6"
        >
          <Loader2 className="w-12 h-12 text-gold" />
        </motion.div>
        <h2 className="font-display text-2xl font-bold mb-2">
          {orderState === "pending"
            ? "Confirming Payment..."
            : "Recording Your Order..."}
        </h2>
        <p className="text-muted-foreground font-body">
          Please wait while we process your order.
        </p>
      </main>
    );
  }

  if (orderState === "error") {
    return (
      <main className="max-w-xl mx-auto px-4 py-24 text-center">
        <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2 text-destructive">
          Payment Issue
        </h2>
        <p className="text-muted-foreground font-body mb-6">{errorMessage}</p>
        <div className="flex gap-3 justify-center">
          <Link to="/cart">
            <Button variant="outline" className="font-ui">
              Back to Cart
            </Button>
          </Link>
          <Link to="/">
            <Button className="gold-gradient text-white border-0 font-ui">
              Back to Home
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-16 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
      >
        <div className="w-20 h-20 rounded-full gold-gradient flex items-center justify-center mx-auto mb-6 shadow-warm-lg">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Order Confirmed!
          </h1>
          <p className="text-muted-foreground font-body mb-2">
            Thank you for your purchase. Your order has been placed
            successfully.
          </p>

          {orderId !== null && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border mt-3 mb-6">
              <Package className="w-4 h-4 text-gold" />
              <span className="font-ui text-sm font-medium text-foreground">
                Order #{orderId.toString()}
              </span>
            </div>
          )}

          <div className="bg-card rounded-2xl border border-border p-6 mb-8 shadow-warm text-left">
            <h3 className="font-ui font-semibold text-sm text-foreground mb-3">
              What&apos;s Next?
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground font-body">
              <li className="flex items-start gap-2">
                <span className="text-gold mt-0.5">✓</span>
                Your order has been recorded and is being prepared
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold mt-0.5">✓</span>
                You&apos;ll receive updates as your order progresses
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold mt-0.5">✓</span>
                Track your order in the Orders section
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/orders">
              <Button
                variant="outline"
                className="font-ui gap-2 border-border w-full sm:w-auto"
              >
                View My Orders
              </Button>
            </Link>
            <Link to="/shop">
              <Button className="gold-gradient text-white border-0 hover:opacity-90 font-ui gap-2 w-full sm:w-auto">
                Continue Shopping <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </main>
  );
}
