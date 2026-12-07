export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function generateUniqueSlug(
  nombre: string,
  isTaken: (slug: string) => Promise<boolean>,
): Promise<string> {
  const base = slugify(nombre) || "item";
  let slug = base;
  let counter = 1;

  while (await isTaken(slug)) {
    counter += 1;
    slug = `${base}-${counter}`;
  }

  return slug;
}
