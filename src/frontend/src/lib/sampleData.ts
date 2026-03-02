import { ProductCategory } from "../backend";

export interface SampleProduct {
  id: bigint;
  name: string;
  description: string;
  priceCents: bigint;
  category: ProductCategory;
  stockQuantity: bigint;
  imageUrl: string;
}

export const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    id: BigInt(1),
    name: "Botanical Art Poster",
    description:
      "A lush, museum-quality botanical print featuring exotic tropical leaves and delicate flowers. Printed on archival paper with rich, true-to-life colors. Perfect for living rooms, offices, or any space that needs a touch of nature's elegance.",
    priceCents: BigInt(2999),
    category: ProductCategory.poster,
    stockQuantity: BigInt(25),
    imageUrl: "/assets/generated/product-botanical-poster.dim_600x800.jpg",
  },
  {
    id: BigInt(2),
    name: "Neon Glow Light",
    description:
      "A stunning hand-crafted neon light in warm amber tones, shaped into an elegant circular design. Creates a warm, inviting ambiance perfect for bedrooms, living rooms, or as a statement piece for any modern interior.",
    priceCents: BigInt(4999),
    category: ProductCategory.light,
    stockQuantity: BigInt(12),
    imageUrl: "/assets/generated/product-neon-light.dim_600x800.jpg",
  },
  {
    id: BigInt(3),
    name: "Minimalist Black Frame",
    description:
      "A sleek, matte-black picture frame crafted with precision and care. The clean lines and refined finish complement any artwork or photograph. Available in multiple sizes to suit your creative vision.",
    priceCents: BigInt(1999),
    category: ProductCategory.frame,
    stockQuantity: BigInt(40),
    imageUrl: "/assets/generated/product-black-frame.dim_600x800.jpg",
  },
  {
    id: BigInt(4),
    name: "City Skyline Poster",
    description:
      "A dramatic, large-format art print capturing a city skyline at golden hour, with warm amber reflections dancing across the water. This editorial-quality poster transforms any wall into a statement piece.",
    priceCents: BigInt(3499),
    category: ProductCategory.poster,
    stockQuantity: BigInt(18),
    imageUrl: "/assets/generated/product-city-poster.dim_600x800.jpg",
  },
  {
    id: BigInt(5),
    name: "Fairy String Lights",
    description:
      "Delicate Edison-bulb string lights that cast a warm, golden glow. Perfect for creating cozy ambiance in bedrooms, patios, or as a romantic backdrop. 5 meters of LED lights, energy-efficient and long-lasting.",
    priceCents: BigInt(2499),
    category: ProductCategory.light,
    stockQuantity: BigInt(30),
    imageUrl: "/assets/generated/product-fairy-lights.dim_600x800.jpg",
  },
  {
    id: BigInt(6),
    name: "Rustic Wood Frame",
    description:
      "A beautifully crafted picture frame in warm honey-oak wood with natural grain texture. Handmade by artisans using sustainably sourced timber. The organic warmth of this frame brings a timeless, curated feel to any artwork.",
    priceCents: BigInt(3999),
    category: ProductCategory.frame,
    stockQuantity: BigInt(15),
    imageUrl: "/assets/generated/product-wood-frame.dim_600x800.jpg",
  },
];

export function formatPrice(cents: bigint | number): string {
  const num = typeof cents === "bigint" ? Number(cents) : cents;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num / 100);
}

export function getCategoryLabel(category: ProductCategory): string {
  switch (category) {
    case ProductCategory.poster:
      return "Poster";
    case ProductCategory.light:
      return "Light";
    case ProductCategory.frame:
      return "Frame";
    default:
      return "Other";
  }
}

export function getCategoryColor(category: ProductCategory): {
  bg: string;
  text: string;
} {
  switch (category) {
    case ProductCategory.poster:
      return { bg: "bg-amber-100", text: "text-amber-800" };
    case ProductCategory.light:
      return { bg: "bg-yellow-100", text: "text-yellow-800" };
    case ProductCategory.frame:
      return { bg: "bg-stone-100", text: "text-stone-800" };
    default:
      return { bg: "bg-secondary", text: "text-secondary-foreground" };
  }
}
