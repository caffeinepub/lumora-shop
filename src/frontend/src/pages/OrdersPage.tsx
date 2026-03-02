import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useOrderHistory } from "@/hooks/useQueries";
import { SAMPLE_PRODUCTS, formatPrice } from "@/lib/sampleData";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCheck,
  Clock,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { OrderStatus } from "../backend";

function getStatusConfig(status: OrderStatus) {
  switch (status) {
    case OrderStatus.pending:
      return {
        label: "Pending",
        icon: <Clock className="w-3.5 h-3.5" />,
        classes: "bg-amber-100 text-amber-700",
      };
    case OrderStatus.shipped:
      return {
        label: "Shipped",
        icon: <Truck className="w-3.5 h-3.5" />,
        classes: "bg-blue-100 text-blue-700",
      };
    case OrderStatus.delivered:
      return {
        label: "Delivered",
        icon: <CheckCheck className="w-3.5 h-3.5" />,
        classes: "bg-green-100 text-green-700",
      };
    case OrderStatus.cancelled:
      return {
        label: "Cancelled",
        icon: <XCircle className="w-3.5 h-3.5" />,
        classes: "bg-red-100 text-red-700",
      };
    default:
      return {
        label: String(status),
        icon: <Clock className="w-3.5 h-3.5" />,
        classes: "bg-secondary text-secondary-foreground",
      };
  }
}

function getProductName(id: bigint): string {
  const sample = SAMPLE_PRODUCTS.find((p) => p.id === id);
  return sample?.name ?? `Product #${id}`;
}

export function OrdersPage() {
  const { identity, login } = useInternetIdentity();
  const { data: orders, isLoading } = useOrderHistory();

  if (!identity) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-24 text-center">
        <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-40" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Sign in to view your orders
        </h2>
        <p className="text-muted-foreground font-body mb-6">
          You need to be signed in to see your order history.
        </p>
        <Button
          onClick={login}
          className="gold-gradient text-white border-0 font-ui"
        >
          Sign In
        </Button>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="space-y-4">
          {["s1", "s2", "s3"].map((sk) => (
            <Skeleton key={sk} className="h-32 rounded-xl" />
          ))}
        </div>
      </main>
    );
  }

  const orderList = orders ?? [];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground">
            My Orders
          </h1>
          <span className="text-sm text-muted-foreground font-ui">
            {orderList.length} order{orderList.length !== 1 ? "s" : ""}
          </span>
        </div>
      </motion.div>

      {orderList.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-24"
        >
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-40" />
          <h2 className="font-display text-xl font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground font-body mb-6">
            Start shopping to create your first order!
          </p>
          <Link to="/shop">
            <Button className="gold-gradient text-white border-0 font-ui gap-2">
              Browse Collection <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orderList.map((order, i) => {
            const statusConfig = getStatusConfig(order.status);
            const date = new Date(Number(order.createdAt) / 1_000_000);

            return (
              <motion.div
                key={order.id.toString()}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="bg-card rounded-2xl border border-border p-5 shadow-warm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-ui font-semibold text-foreground flex items-center gap-2">
                      <Package className="w-4 h-4 text-gold" />
                      Order #{order.id.toString()}
                    </h3>
                    <p className="text-sm text-muted-foreground font-body mt-0.5">
                      {date.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      className={`${statusConfig.classes} border-0 font-ui text-xs flex items-center gap-1`}
                    >
                      {statusConfig.icon}
                      {statusConfig.label}
                    </Badge>
                    <span className="font-ui font-bold text-foreground">
                      {formatPrice(order.totalCents)}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1">
                  {order.items.map((item) => (
                    <div
                      key={item.productId.toString()}
                      className="flex items-center justify-between text-sm"
                    >
                      <Link
                        to="/product/$id"
                        params={{ id: item.productId.toString() }}
                        className="text-muted-foreground hover:text-foreground font-body transition-colors"
                      >
                        {getProductName(item.productId)}
                      </Link>
                      <span className="text-muted-foreground font-ui">
                        ×{Number(item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </main>
  );
}
