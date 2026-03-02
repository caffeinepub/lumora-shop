import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useAllOrders,
  useAssignRole,
  useCreateProduct,
  useDeleteProduct,
  useIsAdmin,
  useIsStripeConfigured,
  useProducts,
  useSetStripeConfiguration,
  useUpdateOrderStatus,
  useUpdateProduct,
} from "@/hooks/useQueries";
import { formatPrice, getCategoryLabel } from "@/lib/sampleData";
import { getSecretParameter } from "@/utils/urlParams";
import { Principal } from "@icp-sdk/core/principal";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ChevronDown,
  Info,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { OrderStatus, ProductCategory, UserRole } from "../backend";
import type { Order, Product } from "../backend";

const ORDER_STATUSES = [
  OrderStatus.pending,
  OrderStatus.shipped,
  OrderStatus.delivered,
  OrderStatus.cancelled,
];

const statusLabels: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "Pending",
  [OrderStatus.shipped]: "Shipped",
  [OrderStatus.delivered]: "Delivered",
  [OrderStatus.cancelled]: "Cancelled",
};

const statusColors: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "bg-amber-100 text-amber-700",
  [OrderStatus.shipped]: "bg-blue-100 text-blue-700",
  [OrderStatus.delivered]: "bg-green-100 text-green-700",
  [OrderStatus.cancelled]: "bg-red-100 text-red-700",
};

interface ProductFormData {
  name: string;
  description: string;
  priceCents: string;
  category: ProductCategory;
  stockQuantity: string;
  imageFile: File | null;
}

const EMPTY_FORM: ProductFormData = {
  name: "",
  description: "",
  priceCents: "",
  category: ProductCategory.poster,
  stockQuantity: "",
  imageFile: null,
};

export function AdminPage() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const queryClient = useQueryClient();
  const [isRetrying, setIsRetrying] = useState(false);

  if (!identity) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-24 text-center">
        <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-40" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Sign in Required
        </h2>
        <p className="text-muted-foreground font-body mb-6">
          You need to sign in to access the admin panel.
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

  if (adminLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-12">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    const adminToken = getSecretParameter("caffeineAdminToken");
    const currentUrl = window.location.origin + window.location.pathname;
    const adminClaimUrl = `${currentUrl}#caffeineAdminToken=YOUR_TOKEN`;

    const handleRetry = async () => {
      setIsRetrying(true);
      try {
        // Invalidate the actor so it re-runs _initializeAccessControlWithSecret
        await queryClient.invalidateQueries({ queryKey: ["actor"] });
        await queryClient.refetchQueries({ queryKey: ["actor"] });
        // Then re-check admin status
        await queryClient.invalidateQueries({ queryKey: ["is-admin"] });
        await queryClient.refetchQueries({ queryKey: ["is-admin"] });
        toast.success("Retried admin claim — checking your access…");
      } catch {
        toast.error("Retry failed. Please reload the page and try again.");
      } finally {
        setIsRetrying(false);
      }
    };

    return (
      <main className="max-w-2xl mx-auto px-4 py-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center"
        >
          <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2 text-destructive">
            Access Denied
          </h2>
          <p className="text-muted-foreground font-body mb-8">
            You don&apos;t have admin privileges to access this panel.
          </p>
        </motion.div>

        {/* Admin token detected — offer retry */}
        {adminToken && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6 text-left"
          >
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-ui font-semibold text-amber-800 text-sm mb-1">
                  Admin token detected
                </p>
                <p className="text-amber-700 font-body text-sm mb-4">
                  It looks like you signed in before providing the admin token,
                  so your account was registered as a regular user. Click{" "}
                  <strong>Retry Claiming Admin</strong> to re-run the
                  initialization with your token.
                </p>
                <Button
                  onClick={() => void handleRetry()}
                  disabled={isRetrying}
                  className="gold-gradient text-white border-0 font-ui gap-2 shadow-warm"
                >
                  {isRetrying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Retrying…
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Retry Claiming Admin
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Instructions for first-time admin claim */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: adminToken ? 0.2 : 0.1 }}
          className="bg-card border border-border rounded-xl p-5 mb-6 text-left"
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="font-ui font-semibold text-foreground text-sm mb-2">
                How to claim admin access
              </p>
              <ol className="space-y-2 text-sm font-body text-muted-foreground list-decimal list-inside">
                <li>
                  Find your admin token in the{" "}
                  <strong className="text-foreground">
                    Caffeine project dashboard
                  </strong>
                  .
                </li>
                <li>
                  Open this URL in your browser, replacing{" "}
                  <code className="bg-secondary px-1 py-0.5 rounded text-xs font-mono">
                    YOUR_TOKEN
                  </code>{" "}
                  with your actual token:
                </li>
              </ol>
              <div className="mt-3 bg-secondary rounded-lg px-3 py-2 font-mono text-xs text-foreground break-all select-all">
                {adminClaimUrl}
              </div>
              <p className="mt-3 text-xs text-muted-foreground font-body">
                Sign in with Internet Identity on that page. Your account will
                be promoted to admin automatically.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => void navigate({ to: "/" })}
            className="font-ui"
          >
            Back to Home
          </Button>
        </div>
      </main>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold text-foreground mb-8">
          Admin Dashboard
        </h1>
      </motion.div>

      <Tabs defaultValue="products">
        <TabsList className="bg-secondary/70 border border-border mb-8 h-auto flex-wrap">
          <TabsTrigger
            value="products"
            className="font-ui gap-2 data-[state=active]:bg-espresso data-[state=active]:text-primary-foreground"
          >
            <Package className="w-4 h-4" />
            Products
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="font-ui gap-2 data-[state=active]:bg-espresso data-[state=active]:text-primary-foreground"
          >
            <ShoppingCart className="w-4 h-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger
            value="stripe"
            className="font-ui gap-2 data-[state=active]:bg-espresso data-[state=active]:text-primary-foreground"
          >
            <Settings className="w-4 h-4" />
            Stripe
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="font-ui gap-2 data-[state=active]:bg-espresso data-[state=active]:text-primary-foreground"
          >
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <ProductsPanel />
        </TabsContent>
        <TabsContent value="orders">
          <OrdersPanel />
        </TabsContent>
        <TabsContent value="stripe">
          <StripePanel />
        </TabsContent>
        <TabsContent value="users">
          <UsersPanel />
        </TabsContent>
      </Tabs>
    </main>
  );
}

// ─── Products Panel ────────────────────────────────────────────────────────────

function ProductsPanel() {
  const { data: products, isLoading } = useProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const openCreate = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setUploadProgress(0);
    setDialogOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      priceCents: (Number(product.priceCents) / 100).toFixed(2),
      category: product.category,
      stockQuantity: product.stockQuantity.toString(),
      imageFile: null,
    });
    setUploadProgress(0);
    setDialogOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setForm((f) => ({ ...f, imageFile: file }));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.priceCents || !form.stockQuantity) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Import ExternalBlob from backend
    const { ExternalBlob } = await import("../backend");
    type BlobType = ReturnType<typeof ExternalBlob.fromBytes>;

    let imageBlob: BlobType;

    if (form.imageFile) {
      setIsUploading(true);
      try {
        const bytes = new Uint8Array(await form.imageFile.arrayBuffer());
        imageBlob = ExternalBlob.fromBytes(bytes).withUploadProgress(
          (pct: number) => setUploadProgress(pct),
        );
      } catch {
        toast.error("Failed to prepare image");
        setIsUploading(false);
        return;
      }
      setIsUploading(false);
    } else if (editingProduct) {
      imageBlob = editingProduct.imageBlob;
    } else {
      imageBlob = ExternalBlob.fromBytes(new Uint8Array(0));
    }

    const productData: Product = {
      id: editingProduct?.id ?? BigInt(0),
      name: form.name,
      description: form.description,
      priceCents: BigInt(Math.round(Number.parseFloat(form.priceCents) * 100)),
      category: form.category,
      stockQuantity: BigInt(Number.parseInt(form.stockQuantity)),
      imageBlob,
    };

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync(productData);
        toast.success("Product updated");
      } else {
        await createProduct.mutateAsync(productData);
        toast.success("Product created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct.mutateAsync(id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-bold">Products</h2>
        <Button
          onClick={openCreate}
          className="gold-gradient text-white border-0 font-ui gap-2 shadow-warm"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {["s1", "s2", "s3"].map((sk) => (
            <Skeleton key={sk} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : !products || products.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-2xl border border-border">
          <Package className="w-10 h-10 mx-auto text-muted-foreground opacity-40 mb-3" />
          <p className="text-muted-foreground font-body">No products yet.</p>
          <Button
            onClick={openCreate}
            variant="outline"
            className="mt-4 font-ui"
          >
            Add your first product
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden bg-card shadow-warm">
          <Table>
            <TableHeader>
              <TableRow className="border-border bg-secondary/40">
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Product
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Category
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Price
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Stock
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow
                  key={p.id.toString()}
                  className="border-border hover:bg-secondary/20"
                >
                  <TableCell>
                    <span className="font-body font-medium text-foreground text-sm line-clamp-1">
                      {p.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-secondary text-secondary-foreground border-0 font-ui text-xs">
                      {getCategoryLabel(p.category)}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-ui font-medium text-sm">
                    {formatPrice(p.priceCents)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`text-sm font-ui ${
                        Number(p.stockQuantity) === 0
                          ? "text-destructive"
                          : Number(p.stockQuantity) <= 5
                            ? "text-amber-600"
                            : "text-green-700"
                      }`}
                    >
                      {Number(p.stockQuantity)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-secondary"
                        onClick={() => openEdit(p)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-destructive/10 text-destructive"
                        onClick={() => handleDelete(p.id, p.name)}
                        disabled={deleteProduct.isPending}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Product Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="font-ui text-sm">Name *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Product name"
                className="border-border font-body"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-ui text-sm">Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Product description..."
                rows={3}
                className="border-border font-body resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-ui text-sm">Price (USD) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.priceCents}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, priceCents: e.target.value }))
                  }
                  placeholder="29.99"
                  className="border-border font-body"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-ui text-sm">Stock *</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.stockQuantity}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, stockQuantity: e.target.value }))
                  }
                  placeholder="50"
                  className="border-border font-body"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-ui text-sm">Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, category: v as ProductCategory }))
                }
              >
                <SelectTrigger className="border-border font-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ProductCategory.poster}>Poster</SelectItem>
                  <SelectItem value={ProductCategory.light}>Light</SelectItem>
                  <SelectItem value={ProductCategory.frame}>Frame</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-ui text-sm">
                Product Image
                {editingProduct ? " (leave empty to keep current)" : ""}
              </Label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="product-image"
                />
                <label
                  htmlFor="product-image"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="w-6 h-6 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground font-body">
                    {form.imageFile
                      ? form.imageFile.name
                      : "Click to upload image"}
                  </span>
                </label>
              </div>
              {isUploading && (
                <div className="w-full bg-secondary rounded-full h-1.5 mt-1">
                  <div
                    className="bg-gold h-1.5 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="font-ui"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={
                createProduct.isPending ||
                updateProduct.isPending ||
                isUploading
              }
              className="gold-gradient text-white border-0 font-ui gap-2"
            >
              {createProduct.isPending || updateProduct.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : editingProduct ? (
                "Update Product"
              ) : (
                "Create Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Orders Panel ─────────────────────────────────────────────────────────────

function OrdersPanel() {
  const { data: orders, isLoading } = useAllOrders();
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (order: Order, newStatus: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ orderId: order.id, status: newStatus });
      toast.success(`Order #${order.id} status updated`);
    } catch {
      toast.error("Failed to update order status");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {["s1", "s2", "s3"].map((sk) => (
          <Skeleton key={sk} className="h-16 rounded-lg" />
        ))}
      </div>
    );
  }

  const orderList = orders ?? [];

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-6">All Orders</h2>

      {orderList.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-2xl border border-border">
          <ShoppingCart className="w-10 h-10 mx-auto text-muted-foreground opacity-40 mb-3" />
          <p className="text-muted-foreground font-body">No orders yet.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden bg-card shadow-warm">
          <Table>
            <TableHeader>
              <TableRow className="border-border bg-secondary/40">
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Order
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Date
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Total
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Items
                </TableHead>
                <TableHead className="font-ui text-xs uppercase tracking-wide">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orderList.map((order) => {
                const date = new Date(Number(order.createdAt) / 1_000_000);
                return (
                  <TableRow
                    key={order.id.toString()}
                    className="border-border hover:bg-secondary/20"
                  >
                    <TableCell className="font-ui font-medium text-sm">
                      #{order.id.toString()}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground font-body">
                      {date.toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-ui font-medium text-sm">
                      {formatPrice(order.totalCents)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground font-body">
                      {order.items.length} item
                      {order.items.length !== 1 ? "s" : ""}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        onValueChange={(v) =>
                          handleStatusChange(order, v as OrderStatus)
                        }
                        disabled={updateStatus.isPending}
                      >
                        <SelectTrigger
                          className={`w-36 h-8 text-xs font-ui border-0 ${statusColors[order.status]} rounded-full px-3`}
                        >
                          <SelectValue />
                          <ChevronDown className="w-3 h-3 ml-1 opacity-60" />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((s) => (
                            <SelectItem
                              key={s}
                              value={s}
                              className="font-ui text-xs"
                            >
                              {statusLabels[s]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── Stripe Panel ─────────────────────────────────────────────────────────────

function StripePanel() {
  const { data: isConfigured } = useIsStripeConfigured();
  const setStripeConfig = useSetStripeConfiguration();
  const [secretKey, setSecretKey] = useState("");
  const [allowedCountries, setAllowedCountries] = useState("US, GB, CA, AU");

  const handleSave = async () => {
    if (!secretKey.startsWith("sk_")) {
      toast.error("Invalid Stripe secret key. Should start with 'sk_'");
      return;
    }
    const countries = allowedCountries
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    try {
      await setStripeConfig.mutateAsync({
        secretKey,
        allowedCountries: countries,
      });
      toast.success("Stripe configuration saved");
      setSecretKey("");
    } catch {
      toast.error("Failed to save Stripe configuration");
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="font-display text-xl font-bold mb-2">
        Stripe Configuration
      </h2>
      <p className="text-sm text-muted-foreground font-body mb-6">
        Configure Stripe to enable payment processing in your store.
      </p>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-warm space-y-4">
        {isConfigured !== undefined && (
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-ui ${
              isConfigured
                ? "bg-green-50 text-green-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <span>
              {isConfigured
                ? "✓ Stripe is configured"
                : "⚠ Stripe is not configured"}
            </span>
          </div>
        )}

        <div className="space-y-2">
          <Label className="font-ui text-sm">Stripe Secret Key</Label>
          <Input
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder="sk_live_... or sk_test_..."
            className="border-border font-body"
          />
          <p className="text-xs text-muted-foreground font-body">
            Found in your Stripe Dashboard → Developers → API Keys
          </p>
        </div>

        <div className="space-y-2">
          <Label className="font-ui text-sm">Allowed Countries</Label>
          <Input
            value={allowedCountries}
            onChange={(e) => setAllowedCountries(e.target.value)}
            placeholder="US, GB, CA, AU"
            className="border-border font-body"
          />
          <p className="text-xs text-muted-foreground font-body">
            Comma-separated ISO country codes
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={setStripeConfig.isPending || !secretKey}
          className="w-full gold-gradient text-white border-0 font-ui gap-2"
        >
          {setStripeConfig.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Configuration"
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── Users Panel ──────────────────────────────────────────────────────────────

function UsersPanel() {
  const assignRole = useAssignRole();
  const [principalStr, setPrincipalStr] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.admin);

  const handleAssign = async () => {
    if (!principalStr.trim()) {
      toast.error("Please enter a principal ID");
      return;
    }
    try {
      const principal = Principal.fromText(principalStr.trim());
      await assignRole.mutateAsync({ principal, role });
      toast.success(
        `Role "${role}" assigned to ${principalStr.slice(0, 8)}...`,
      );
      setPrincipalStr("");
    } catch {
      toast.error("Failed to assign role. Check the principal ID.");
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="font-display text-xl font-bold mb-2">User Roles</h2>
      <p className="text-sm text-muted-foreground font-body mb-6">
        Assign admin or user roles to principals.
      </p>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-warm space-y-4">
        <div className="space-y-2">
          <Label className="font-ui text-sm">Principal ID</Label>
          <Input
            value={principalStr}
            onChange={(e) => setPrincipalStr(e.target.value)}
            placeholder="aaaaa-bbbbb-ccccc-ddddd-eee"
            className="border-border font-body font-mono text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label className="font-ui text-sm">Role</Label>
          <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
            <SelectTrigger className="border-border font-body">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UserRole.admin}>Admin</SelectItem>
              <SelectItem value={UserRole.user}>User</SelectItem>
              <SelectItem value={UserRole.guest}>Guest</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleAssign}
          disabled={assignRole.isPending || !principalStr}
          className="w-full gold-gradient text-white border-0 font-ui gap-2"
        >
          {assignRole.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Assigning...
            </>
          ) : (
            "Assign Role"
          )}
        </Button>
      </div>

      <div className="mt-6">
        <Link
          to="/admin"
          className="text-sm text-muted-foreground hover:text-foreground font-ui transition-colors"
        >
          ← Back to Admin
        </Link>
      </div>
    </div>
  );
}
