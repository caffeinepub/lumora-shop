import { ProductCard } from "@/components/ProductCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProductsByCategory } from "@/hooks/useQueries";
import { SAMPLE_PRODUCTS } from "@/lib/sampleData";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ProductCategory } from "../backend";

type CategoryFilter = "all" | ProductCategory;

const TABS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: ProductCategory.poster, label: "Posters" },
  { value: ProductCategory.light, label: "Lights" },
  { value: ProductCategory.frame, label: "Frames" },
];

export function ShopPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as Record<string, string>;
  const categoryParam = search.category as CategoryFilter | undefined;
  const [activeTab, setActiveTab] = useState<CategoryFilter>(
    categoryParam &&
      Object.values(ProductCategory).includes(categoryParam as ProductCategory)
      ? (categoryParam as ProductCategory)
      : "all",
  );

  const { data: backendProducts, isLoading } = useProductsByCategory(activeTab);

  useEffect(() => {
    if (
      categoryParam &&
      Object.values(ProductCategory).includes(categoryParam as ProductCategory)
    ) {
      setActiveTab(categoryParam as ProductCategory);
    } else if (!categoryParam) {
      setActiveTab("all");
    }
  }, [categoryParam]);

  const handleTabChange = (value: string) => {
    const tab = value as CategoryFilter;
    setActiveTab(tab);
    if (tab === "all") {
      void navigate({ to: "/shop" });
    } else {
      void navigate({ to: "/shop", search: { category: tab } });
    }
  };

  const displayProducts =
    backendProducts && backendProducts.length > 0
      ? backendProducts
      : activeTab === "all"
        ? SAMPLE_PRODUCTS
        : SAMPLE_PRODUCTS.filter((p) => p.category === activeTab);

  return (
    <main className="min-h-screen">
      {/* Page Header */}
      <div className="bg-secondary/40 border-b border-border py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
              Shop
            </h1>
            <p className="text-muted-foreground font-body">
              Discover our complete collection of posters, lights, and frames
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex items-center justify-between mb-8">
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="bg-secondary/70 border border-border h-10">
              {TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="font-ui text-sm data-[state=active]:bg-espresso data-[state=active]:text-primary-foreground"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground font-ui">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{displayProducts.length} items</span>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {["s1", "s2", "s3", "s4", "s5", "s6"].map((sk) => (
              <div
                key={sk}
                className="rounded-2xl bg-card border border-border overflow-hidden"
              >
                <div className="aspect-[3/4] bg-secondary animate-pulse" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-secondary rounded animate-pulse" />
                  <div className="h-3 bg-secondary rounded animate-pulse w-2/3" />
                  <div className="h-6 bg-secondary rounded animate-pulse w-1/3 mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-semibold mb-2">
              No products found
            </h3>
            <p className="text-muted-foreground font-body">
              No products in this category yet. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProducts.map((product, i) => (
              <ProductCard
                key={product.id.toString()}
                product={product}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
