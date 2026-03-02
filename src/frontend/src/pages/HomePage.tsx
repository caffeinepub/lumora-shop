import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/hooks/useQueries";
import { SAMPLE_PRODUCTS } from "@/lib/sampleData";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Shield, Star, Truck } from "lucide-react";
import { motion } from "motion/react";
import { ProductCategory } from "../backend";

const CATEGORIES = [
  {
    id: "poster",
    label: "Posters",
    emoji: "🎨",
    description: "Museum-quality art prints for every aesthetic",
    category: ProductCategory.poster,
    gradient: "from-amber-50 to-orange-50",
    accent: "text-amber-700",
    border: "border-amber-200",
  },
  {
    id: "light",
    label: "Lights",
    emoji: "✨",
    description: "Ambient lighting to transform your space",
    category: ProductCategory.light,
    gradient: "from-yellow-50 to-amber-50",
    accent: "text-yellow-700",
    border: "border-yellow-200",
  },
  {
    id: "frame",
    label: "Frames",
    emoji: "🖼",
    description: "Artisan frames crafted to showcase your memories",
    category: ProductCategory.frame,
    gradient: "from-stone-50 to-amber-50",
    accent: "text-stone-700",
    border: "border-stone-200",
  },
];

const FEATURES = [
  {
    icon: <Star className="w-5 h-5 text-gold" />,
    title: "Curated Selection",
    description: "Every piece hand-picked by our design team",
  },
  {
    icon: <Truck className="w-5 h-5 text-gold" />,
    title: "Fast Shipping",
    description: "Careful packaging and prompt delivery",
  },
  {
    icon: <Shield className="w-5 h-5 text-gold" />,
    title: "Quality Guarantee",
    description: "Satisfaction guaranteed on every order",
  },
];

export function HomePage() {
  const { data: backendProducts, isLoading } = useProducts();
  const products =
    backendProducts && backendProducts.length > 0
      ? backendProducts.slice(0, 6)
      : SAMPLE_PRODUCTS.slice(0, 6);

  return (
    <main>
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden">
        <div className="relative h-[560px] md:h-[620px]">
          <img
            src="/assets/generated/hero-banner.dim_1200x500.jpg"
            alt="Decorate Your World"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="max-w-lg"
              >
                <span className="inline-block px-3 py-1 rounded-full text-xs font-ui font-medium bg-gold/20 text-gold-light border border-gold/30 mb-4 backdrop-blur-sm">
                  New Collection 2026
                </span>
                <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight mb-4">
                  Decorate{" "}
                  <span
                    className="relative inline-block"
                    style={{
                      WebkitTextStroke: "1px oklch(0.72 0.18 65)",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Your World
                  </span>
                </h1>
                <p className="text-white/80 font-body text-base md:text-lg mb-8 leading-relaxed">
                  Handpicked posters, lights, and frames to transform every room
                  into a space you love.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/shop">
                    <Button className="gold-gradient text-white border-0 hover:opacity-90 shadow-warm font-ui gap-2">
                      Shop Collection
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link
                    to="/shop"
                    search={{ category: "poster" } as Record<string, string>}
                  >
                    <Button
                      variant="outline"
                      className="bg-white/10 text-white border-white/30 hover:bg-white/20 backdrop-blur-sm font-ui"
                    >
                      View Posters
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="bg-secondary/50 border-y border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.4 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-gold-light/30 flex items-center justify-center flex-shrink-0">
                  {f.icon}
                </div>
                <div>
                  <p className="font-ui font-semibold text-sm text-foreground">
                    {f.title}
                  </p>
                  <p className="text-xs text-muted-foreground font-body">
                    {f.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Shop by Category
          </h2>
          <p className="text-muted-foreground font-body max-w-md mx-auto">
            Discover our curated range of home decor essentials
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Link
                to="/shop"
                search={{ category: cat.id } as Record<string, string>}
                className={`block group rounded-2xl border ${cat.border} bg-gradient-to-br ${cat.gradient} p-8 card-hover`}
              >
                <div className="text-4xl mb-4">{cat.emoji}</div>
                <h3
                  className={`font-display text-2xl font-bold ${cat.accent} mb-2`}
                >
                  {cat.label}
                </h3>
                <p className="text-sm text-muted-foreground font-body mb-4">
                  {cat.description}
                </p>
                <span
                  className={`inline-flex items-center gap-1 text-sm font-ui font-medium ${cat.accent} group-hover:gap-2 transition-all`}
                >
                  Shop Now <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Featured Products ─── */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-end justify-between mb-10"
          >
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                Featured Pieces
              </h2>
              <p className="text-muted-foreground font-body">
                Our most-loved products, hand-selected for you
              </p>
            </div>
            <Link to="/shop">
              <Button
                variant="ghost"
                className="hidden sm:flex gap-2 font-ui text-gold hover:text-gold-dark hover:bg-gold-light/20"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>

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
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, i) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  index={i}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/shop">
              <Button className="gold-gradient text-white border-0 hover:opacity-90 shadow-warm font-ui gap-2">
                View All Products <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="py-16 bg-espresso relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 50%, oklch(0.72 0.18 65), transparent 60%), radial-gradient(circle at 75% 50%, oklch(0.72 0.18 65), transparent 60%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Transform Your Space?
            </h2>
            <p className="text-white/70 font-body mb-8 max-w-md mx-auto">
              Browse our full collection and find the perfect pieces for your
              home.
            </p>
            <Link to="/shop">
              <Button className="gold-gradient text-white border-0 hover:opacity-90 shadow-warm font-ui gap-2 text-base px-8 py-3 h-auto">
                Start Shopping <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
