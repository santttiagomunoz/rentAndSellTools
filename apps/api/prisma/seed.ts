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
        "https://upload.wikimedia.org/wikipedia/commons/5/5c/Cordless_Drill_-_unbranded.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Cordless_drill_Metabo_BS_14%2C4_Li.JPG/960px-Cordless_drill_Metabo_BS_14%2C4_Li.JPG",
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
      images: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Random_orbit_sander.jpg/960px-Random_orbit_sander.jpg"],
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
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Claw-hammer.jpg/960px-Claw-hammer.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Claw_hammer_2.jpg/960px-Claw_hammer_2.jpg",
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
      images: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/2024-09-14_PA_Laser_Rangefinder_001.jpg/960px-2024-09-14_PA_Laser_Rangefinder_001.jpg"],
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
        "https://upload.wikimedia.org/wikipedia/commons/a/ab/Angle_Grinder_-_unbranded.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/AngleGrinder.jpg/960px-AngleGrinder.jpg",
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
      images: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/DeWalt_circular_saw_in_use.jpg/960px-DeWalt_circular_saw_in_use.jpg"],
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
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Adjustable_spanner_2016-05-24.jpg/960px-Adjustable_spanner_2016-05-24.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Chrome_Vanadium_Adjustable_Wrench.jpg/960px-Chrome_Vanadium_Adjustable_Wrench.jpg",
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
      images: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Selection_of_wood_chisels_01.jpg/960px-Selection_of_wood_chisels_01.jpg"],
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
      images: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Tool-level.jpg/960px-Tool-level.jpg"],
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
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/2020_Suwmiarka_cyfrowa.jpg/960px-2020_Suwmiarka_cyfrowa.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Messschieber.jpg/960px-Messschieber.jpg",
      ],
    },
    {
      nombre: "Jigsaw 700W",
      slug: "jigsaw-700w",
      descripcionCorta: "700W jigsaw with variable speed and orbital action.",
      descripcionLarga:
        "A 700W jigsaw with variable speed control, orbital action, and tool-free blade change. Cuts wood, plastic, and metal with precision.",
      precio: 64.9,
      stock: 14,
      attributes: { power: "700W", stroke: "26mm", voltage: "120V" },
      categorySlug: "power-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Makita_DJV181.jpg/960px-Makita_DJV181.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Black_and_Decker_JS600_loaded.jpg/960px-Black_and_Decker_JS600_loaded.jpg",
      ],
    },
    {
      nombre: "Heat Gun 2000W",
      slug: "heat-gun-2000w",
      descripcionCorta: "2000W heat gun with adjustable temperature.",
      descripcionLarga:
        "A 2000W heat gun with adjustable temperature from 50 to 600°C and two airflow settings. Ideal for stripping paint, shrinking tubing, and drying.",
      precio: 39.99,
      stock: 20,
      attributes: { power: "2000W", temperature: "50-600C", airflow: "2 speeds" },
      categorySlug: "power-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Einhell_TH-HA_2000.JPG/960px-Einhell_TH-HA_2000.JPG",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Hot_air_gun_%281%29.jpg/960px-Hot_air_gun_%281%29.jpg",
      ],
    },
    {
      nombre: "Rotary Tool Kit 300W",
      slug: "rotary-tool-kit-300w",
      descripcionCorta: "300W rotary tool kit with accessories and flex shaft.",
      descripcionLarga:
        "A 300W rotary tool kit with variable speed up to 35000 RPM, a flex shaft, and 80 accessories for cutting, grinding, polishing, and engraving.",
      precio: 45.5,
      stock: 16,
      attributes: { power: "300W", speed: "10000-35000 RPM", accessories: "80" },
      categorySlug: "power-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Dremel_4200_-_2018-01-31_%283%29.jpg/960px-Dremel_4200_-_2018-01-31_%283%29.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Jewellery_rotary_tools_in_G%C3%A5seberg.jpg/960px-Jewellery_rotary_tools_in_G%C3%A5seberg.jpg",
      ],
    },
    {
      nombre: "Cordless Impact Driver 18V",
      slug: "impact-driver-18v",
      descripcionCorta: "18V cordless impact driver with two batteries.",
      descripcionLarga:
        "An 18V cordless impact driver delivering high torque for driving large screws and bolts. Includes two batteries, a charger, and a bit set.",
      precio: 119.0,
      stock: 11,
      attributes: { voltage: "18V", torque: "180 Nm", battery: "2 x 2.0Ah" },
      categorySlug: "power-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/HiKOKI_cordless_impact_driver_WH36DC.jpg/960px-HiKOKI_cordless_impact_driver_WH36DC.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/ImpactDriverWithBits.png/960px-ImpactDriverWithBits.png",
      ],
    },
    {
      nombre: "Screwdriver Set 12pc",
      slug: "screwdriver-set-12pc",
      descripcionCorta: "12-piece screwdriver set with Phillips, flat and Torx tips.",
      descripcionLarga:
        "A 12-piece screwdriver set with hardened tips (Phillips, flat, and Torx) and ergonomic handles for comfortable, secure turning.",
      precio: 27.99,
      stock: 40,
      attributes: { pieces: "12", tips: "Phillips/Flat/Torx", handle: "Ergonomic" },
      categorySlug: "hand-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Screwdriver_set_with_great_variety_of_bits_and_ratchet_screwdriver.jpg/960px-Screwdriver_set_with_great_variety_of_bits_and_ratchet_screwdriver.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Precision_Screwdriver_Set_1.jpg/960px-Precision_Screwdriver_Set_1.jpg",
      ],
    },
    {
      nombre: "Pliers Set 3pc",
      slug: "pliers-set-3pc",
      descripcionCorta: "Three-piece pliers set: combination, long-nose and side cutter.",
      descripcionLarga:
        "A three-piece pliers set including combination pliers, long-nose pliers, and side cutters. Forged chrome vanadium steel with comfort grips.",
      precio: 32.4,
      stock: 28,
      attributes: { pieces: "3", types: "Combination/Long-nose/Side cutter", material: "CR-V" },
      categorySlug: "hand-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Tool-pliers.jpg/960px-Tool-pliers.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Various_types_of_pliers_on_display_in_German_hardware_store%2C_2023.jpg/960px-Various_types_of_pliers_on_display_in_German_hardware_store%2C_2023.jpg",
      ],
    },
    {
      nombre: "Retractable Utility Knife",
      slug: "utility-knife",
      descripcionCorta: "Retractable utility knife with SK5 blades.",
      descripcionLarga:
        "A retractable utility knife with a durable aluminum body and SK5 blades. Quick blade change and a belt clip for everyday cutting tasks.",
      precio: 12.9,
      stock: 55,
      attributes: { blade: "SK5", body: "Aluminum", retractable: "true" },
      categorySlug: "hand-tools",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Stanley_quick-change_utility_knife.jpg/960px-Stanley_quick-change_utility_knife.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Sheffield_utility_knife%2C_open.jpg/960px-Sheffield_utility_knife%2C_open.jpg",
      ],
    },
    {
      nombre: "Tape Measure 5m",
      slug: "tape-measure-5m",
      descripcionCorta: "5m retractable tape measure with a 25mm blade.",
      descripcionLarga:
        "A 5m retractable tape measure with a 25mm-wide blade, metric and imperial markings, and a locking mechanism with belt clip.",
      precio: 14.75,
      stock: 50,
      attributes: { length: "5m", width: "25mm", units: "Metric/Imperial" },
      categorySlug: "measuring",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Blue_tape_measure.jpg/960px-Blue_tape_measure.jpg",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Measuring-tape.jpg/960px-Measuring-tape.jpg",
      ],
    },
    {
      nombre: "Cross-Line Laser Level",
      slug: "laser-level-crossline",
      descripcionCorta: "Self-leveling cross-line laser level with 15m range.",
      descripcionLarga:
        "A self-leveling cross-line laser level projecting horizontal and vertical lines up to 15m. Includes a magnetic bracket and carrying case.",
      precio: 58.0,
      stock: 12,
      attributes: { range: "15m", accuracy: "±3mm/10m", selfLeveling: "true" },
      categorySlug: "measuring",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Magnetic_spirit_levels_and_receiver_of_a_rotary_laser_level.jpg/960px-Magnetic_spirit_levels_and_receiver_of_a_rotary_laser_level.jpg",
      ],
    },
    {
      nombre: "Infrared Thermometer",
      slug: "infrared-thermometer",
      descripcionCorta: "Handheld infrared thermometer, -50 to 380°C.",
      descripcionLarga:
        "A handheld infrared thermometer measuring -50 to 380°C without contact. Backlit display, laser targeting, and adjustable emissivity.",
      precio: 36.9,
      stock: 22,
      attributes: { range: "-50 to 380C", emissivity: "0.95", display: "Backlit" },
      categorySlug: "measuring",
      images: [
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Infrared_Thermometer_Handheld_Gun.jpg/960px-Infrared_Thermometer_Handheld_Gun.jpg",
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
