import { Prisma, PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SALT_ROUNDS = 10;
const ADMIN_EMAIL = "admin@rat.com";
const ADMIN_PASSWORD = "Admin123!";

interface SeedProduct {
  nombre: string;
  slug: string;
  descripcionCorta: string;
  descripcionLarga: string;
  precio: number;
  stock: number;
  attributes: Prisma.InputJsonValue;
  categorySlug: string;
  images: string[];
}

async function seedAdmin(): Promise<void> {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { rol: Role.ADMIN, passwordHash },
    create: {
      email: ADMIN_EMAIL,
      nombre: "Admin",
      passwordHash,
      rol: Role.ADMIN,
    },
  });
}

async function seedCategories(): Promise<Record<string, string>> {
  const categoriesData = [
    { nombre: "Power Tools", slug: "power-tools" },
    { nombre: "Hand Tools", slug: "hand-tools" },
    { nombre: "Measuring", slug: "measuring" },
  ];

  const categoryIds: Record<string, string> = {};

  for (const category of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { nombre: category.nombre },
      create: category,
    });
    categoryIds[category.slug] = record.id;
  }

  return categoryIds;
}

async function seedProducts(categoryIds: Record<string, string>): Promise<void> {
  const productsData: SeedProduct[] = [
    {
      nombre: "Cordless Drill 850W",
      slug: "cordless-drill-850w",
      descripcionCorta: "Compact 850W cordless drill with two batteries.",
      descripcionLarga:
        "A lightweight 850W cordless drill ideal for home and professional use. Includes a fast charger, two 20V batteries, and a carrying case.",
      precio: 129.99,
      stock: 15,
      attributes: { power: "850W", voltage: "120V", battery: "20V" },
      categorySlug: "power-tools",
      images: [
        "https://placehold.co/600x400?text=Cordless+Drill+1",
        "https://placehold.co/600x400?text=Cordless+Drill+2",
      ],
    },
    {
      nombre: "Random Orbit Sander",
      slug: "random-orbit-sander",
      descripcionCorta: "300W random orbit sander for smooth finishes.",
      descripcionLarga:
        "A 300W random orbit sander with variable speed control and a dust collection port. Perfect for woodworking and surface preparation.",
      precio: 89.5,
      stock: 8,
      attributes: { power: "300W", voltage: "120V", speed: "12000 OPM" },
      categorySlug: "power-tools",
      images: ["https://placehold.co/600x400?text=Orbit+Sander"],
    },
    {
      nombre: "Claw Hammer 16oz",
      slug: "claw-hammer-16oz",
      descripcionCorta: "Forged steel claw hammer with a rubber grip.",
      descripcionLarga:
        "Durable 16oz forged steel claw hammer with an anti-slip rubber grip and a balanced head for comfortable framing and general use.",
      precio: 24.99,
      stock: 40,
      attributes: { weight: "16oz", handle: "Rubber", head: "Forged Steel" },
      categorySlug: "hand-tools",
      images: [
        "https://placehold.co/600x400?text=Claw+Hammer+1",
        "https://placehold.co/600x400?text=Claw+Hammer+2",
      ],
    },
    {
      nombre: "Digital Laser Measure",
      slug: "digital-laser-measure",
      descripcionCorta: "40m digital laser measure with backlit display.",
      descripcionLarga:
        "A precise 40m digital laser measure with a backlit display, multiple measurement modes, and a rechargeable battery.",
      precio: 59.0,
      stock: 22,
      attributes: { range: "40m", precision: "±2mm", display: "Backlit" },
      categorySlug: "measuring",
      images: ["https://placehold.co/600x400?text=Laser+Measure"],
    },
  ];

  for (const product of productsData) {
    const categoryId = categoryIds[product.categorySlug];

    const record = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        nombre: product.nombre,
        descripcionCorta: product.descripcionCorta,
        descripcionLarga: product.descripcionLarga,
        precio: product.precio,
        stock: product.stock,
        attributes: product.attributes,
        categoryId,
        activo: true,
      },
      create: {
        nombre: product.nombre,
        slug: product.slug,
        descripcionCorta: product.descripcionCorta,
        descripcionLarga: product.descripcionLarga,
        precio: product.precio,
        stock: product.stock,
        attributes: product.attributes,
        categoryId,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: record.id } });
    await prisma.productImage.createMany({
      data: product.images.map((url, index) => ({
        productId: record.id,
        url,
        orden: index,
      })),
    });
  }
}

async function main(): Promise<void> {
  await seedAdmin();
  const categoryIds = await seedCategories();
  await seedProducts(categoryIds);
}

main()
  .then(async () => {
    console.log("Seed completed successfully");
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
