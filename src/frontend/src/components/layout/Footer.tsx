import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-full gold-gradient flex items-center justify-center">
                <span className="text-white font-display font-bold text-xs">
                  L
                </span>
              </div>
              <span className="font-display text-lg font-semibold">
                Lumora Shop
              </span>
            </div>
            <p className="text-sm text-muted-foreground font-body max-w-xs">
              Curated posters, lights, and frames to transform your living
              spaces into something extraordinary.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-ui font-semibold text-sm mb-3 text-foreground">
              Shop
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/shop"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors font-body"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  search={{ category: "poster" } as Record<string, string>}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors font-body"
                >
                  Posters
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  search={{ category: "light" } as Record<string, string>}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors font-body"
                >
                  Lights
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  search={{ category: "frame" } as Record<string, string>}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors font-body"
                >
                  Frames
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-ui font-semibold text-sm mb-3 text-foreground">
              Account
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/orders"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors font-body"
                >
                  My Orders
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors font-body"
                >
                  Cart
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground font-body">
            © {year} Lumora Shop. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground font-body flex items-center gap-1">
            Built with <Heart className="w-3 h-3 text-gold fill-gold" /> using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
