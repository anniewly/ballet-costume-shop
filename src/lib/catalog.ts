import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import data from "@/data/costumes.json";
import { type Category, type Costume, type Photo, SIZES, type Size } from "@/lib/costumes";
import { getSupabase, PHOTO_BUCKET } from "@/lib/supabase";

/** A row of the `costumes` table (see supabase/setup.sql). */
type CostumeRow = {
  slug: string;
  name: string;
  category: Category;
  /** In dollars, e.g. 389.00, so it's easy to edit in the Supabase table editor. */
  price: number;
  description: string | null;
  fabric: string | null;
  sizes: string[] | null;
  featured: boolean | null;
};

const PHOTO_EXTENSIONS = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

/**
 * Alt text from a photo's file name: "2-back-view.jpg" on the Swan Lake tutu
 * becomes "Swan Lake White Tutu, back view". A leading number only sets the order.
 */
function altFromFileName(costumeName: string, fileName: string, index: number): string {
  const words = fileName
    .replace(PHOTO_EXTENSIONS, "")
    .replace(/^\d+[-_ ]*/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return `${costumeName}, ${words || `photo ${index + 1}`}`;
}

/** Shown for a costume that has no photos in Supabase or in the repository yet. */
const NO_PHOTO: Photo = { src: "/costumes/photo-coming-soon.svg", alt: "" };

/**
 * A costume's photos: the files in its Supabase Storage folder, or, while that
 * folder is empty, the photos listed for the same slug in costumes.json.
 */
async function loadPhotos(slug: string, costumeName: string): Promise<Photo[]> {
  const storage = getSupabase()!.storage.from(PHOTO_BUCKET);
  const { data: files, error } = await storage.list(slug, {
    limit: 100,
    sortBy: { column: "name", order: "asc" },
  });
  if (error) throw new Error(`Couldn't list photos for ${slug}: ${error.message}`);
  const photos = files
    .filter((f) => PHOTO_EXTENSIONS.test(f.name))
    .map((f, i) => ({
      src: storage.getPublicUrl(`${slug}/${f.name}`).data.publicUrl,
      alt: altFromFileName(costumeName, f.name, i),
    }));
  if (photos.length > 0) return photos;
  const local = (data as Costume[]).find((c) => c.slug === slug)?.photos ?? [];
  return local.length > 0 ? local : [NO_PHOTO];
}

async function loadFromSupabase(): Promise<Costume[]> {
  const { data: rows, error } = await getSupabase()!
    .from("costumes")
    .select("slug, name, category, price, description, fabric, sizes, featured")
    .eq("for_sale", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(`Couldn't load costumes: ${error.message}`);

  return Promise.all(
    (rows as CostumeRow[]).map(async (row) => ({
      slug: row.slug,
      name: row.name,
      category: row.category,
      price: Math.round(Number(row.price) * 100),
      description: row.description ?? "",
      fabric: row.fabric ?? "",
      sizes: (row.sizes ?? []).filter((s): s is Size => (SIZES as readonly string[]).includes(s)),
      photos: await loadPhotos(row.slug, row.name),
      featured: row.featured ?? false,
    })),
  );
}

/**
 * All costumes for sale. They come from Supabase when it's configured, and
 * from src/data/costumes.json otherwise. Results are cached and refreshed in
 * the background, so edits made in Supabase show on the site within a few minutes.
 */
export async function getCostumes(): Promise<Costume[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("costumes");
  return getSupabase() ? loadFromSupabase() : (data as Costume[]);
}

export async function getFeaturedCostumes(): Promise<Costume[]> {
  return (await getCostumes()).filter((c) => c.featured);
}

export async function getCostume(slug: string): Promise<Costume | undefined> {
  return (await getCostumes()).find((c) => c.slug === slug);
}
