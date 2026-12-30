import originals from "@/data/pictures.json";

const known: Record<string, number> = originals;

/**
 * Tells next/image where the ready-made sizes are (scripts/pictures.mjs). They are plain files, so nobody has to wait until a
 * server has made one, and no monthly limit can leave a visitor without pictures.
 */
export default function pictures({ src, width }: { src: string; width: number }) {
  const original = known[src];
  return original && width < original ? `/pictures${src.replace(/\.webp$/, `-${width}.webp`)}` : src;
}
