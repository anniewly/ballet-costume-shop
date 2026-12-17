/**
 * Costume types and constants, safe to use in the browser. The catalog itself
 * is loaded on the server by `@/lib/catalog`.
 */
export const SIZES = ["XS", "S", "M", "L"] as const;
export type Size = (typeof SIZES)[number];

export type Category = "tutus" | "leotards" | "character" | "kids";

export const CATEGORY_LABELS: Record<Category, string> = {
  tutus: "Tutus",
  leotards: "Leotards",
  character: "Character",
  kids: "Kids",
};

export type Photo = {
  src: string;
  alt: string;
};

export type Costume = {
  slug: string;
  name: string;
  category: Category;
  /** Price in cents, in the shop currency. */
  price: number;
  description: string;
  fabric: string;
  sizes: Size[];
  photos: Photo[];
  featured: boolean;
};
