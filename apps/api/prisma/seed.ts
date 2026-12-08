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
        "https://picsum.photos/seed/Cordless+Drill+1/600/400",
        "https://picsum.photos/seed/Cordless+Drill+2/600/400",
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
      images: ["https://picsum.photos/seed/Orbit+Sander/600/400"],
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
        "https://picsum.photos/seed/Claw+Hammer+1/600/400",
        "https://picsum.photos/seed/Claw+Hammer+2/600/400",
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
      images: ["https://picsum.photos/seed/Laser+Measure/600/400"],
    },
    {
      nombre: "Angle Grinder 900W",
      slug: "angle-grinder-900w",
      descripcionCorta: "900W angle grinder with a 115mm disc for cutting and grinding.",
      descripcionLarga:
        "A powerful 900W angle grinder with a 115mm disc, adjustable guard, and side handle. Ideal for metal cutting, grinding, and surface preparation.",
      precio: 74.9,
      stock: 12,
      attributes: { power: "900W", disc: "115mm", voltage: "120V" },
      categorySlug: "power-tools",
      images: [
        "https://picsum.photos/seed/Angle+Grinder+1/600/400",
        "https://picsum.photos/seed/Angle+Grinder+2/600/400",
      ],
    },
    {
      nombre: "Circular Saw 1500W",
      slug: "circular-saw-1500w",
      descripcionCorta: "1500W circular saw with a 7-1/4 inch blade.",
      descripcionLarga:
        "A 1500W circular saw with a 7-1/4 inch carbide blade, depth and bevel adjustment, and a dust port. Built for fast, straight cuts in wood.",
      precio: 99.0,
      stock: 10,
      attributes: { power: "1500W", blade: "7-1/4 in", voltage: "120V" },
      categorySlug: "power-tools",
      images: ["https://picsum.photos/seed/Circular+Saw/600/400"],
    },
    {
      nombre: 'Adjustable Wrench 10"',
      slug: "adjustable-wrench-10in",
      descripcionCorta: "10 inch chrome vanadium adjustable wrench.",
      descripcionLarga:
        "A durable 10 inch adjustable wrench forged from chrome vanadium steel, with a smooth worm gear and a comfortable grip for everyday tightening jobs.",
      precio: 18.5,
      stock: 60,
      attributes: { size: "10 in", material: "Chrome Vanadium" },
      categorySlug: "hand-tools",
      images: [
        "https://picsum.photos/seed/Adjustable+Wrench+1/600/400",
        "https://picsum.photos/seed/Adjustable+Wrench+2/600/400",
      ],
    },
    {
      nombre: "Wood Chisel Set 4pc",
      slug: "wood-chisel-set-4pc",
      descripcionCorta: "Four-piece wood chisel set with CR-V blades.",
      descripcionLarga:
        "A four-piece wood chisel set with hardened chrome vanadium blades and wooden handles. Includes 1/4, 1/2, 3/4, and 1 inch sizes for joinery and carving.",
      precio: 34.75,
      stock: 25,
      attributes: { pieces: "4", blade: "CR-V", handle: "Wood" },
      categorySlug: "hand-tools",
      images: ["https://picsum.photos/seed/Wood+Chisel+Set/600/400"],
    },
    {
      nombre: 'Spirit Level 24"',
      slug: "spirit-level-24in",
      descripcionCorta: "24 inch aluminum spirit level with three vials.",
      descripcionLarga:
        "A 24 inch aluminum spirit level with three vials (horizontal, vertical, and 45 degrees) and shock-absorbing end caps for accurate leveling on any job.",
      precio: 21.99,
      stock: 30,
      attributes: { length: "24 in", accuracy: "±0.5mm/m", material: "Aluminum" },
      categorySlug: "measuring",
      images: ["https://picsum.photos/seed/Spirit+Level/600/400"],
    },
    {
      nombre: "Digital Caliper 150mm",
      slug: "digital-caliper-150mm",
      descripcionCorta: "150mm digital caliper with 0.01mm resolution.",
      descripcionLarga:
        "A 150mm digital caliper with a 0.01mm resolution and an easy-to-read LCD. Measures inside, outside, depth, and step dimensions with a hardened stainless steel body.",
      precio: 27.4,
      stock: 18,
      attributes: { range: "150mm", resolution: "0.01mm" },
      categorySlug: "measuring",
      images: [
        "https://picsum.photos/seed/Digital+Caliper+1/600/400",
        "https://picsum.photos/seed/Digital+Caliper+2/600/400",
      ],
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
