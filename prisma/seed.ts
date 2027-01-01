import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const catalog = [
  {
    category: { slug: "road-running", name: "Road Running" },
    slug: "stride-demo-tempo-01",
    name: "Tempo 01",
    description: "Daily road trainer with engineered mesh, a responsive foam midsole, and an 8 mm heel drop.",
    colorway: "Chalk / Volt",
    skuPrefix: "STRIDE-DEMO-TEMP",
    priceMinor: 12500,
  },
  {
    category: { slug: "trail-running", name: "Trail Running" },
    slug: "stride-demo-ridge-02",
    name: "Ridge 02",
    description: "Trail runner with a protective toe cap and 4 mm directional lugs for loose terrain.",
    colorway: "Moss / Basalt",
    skuPrefix: "STRIDE-DEMO-RDGE",
    priceMinor: 14500,
  },
  {
    category: { slug: "lifestyle", name: "Lifestyle" },
    slug: "stride-demo-court-83",
    name: "Court 83",
    description: "Low-profile court sneaker with suede overlays, a padded collar, and a gum rubber cupsole.",
    colorway: "Bone / Gum",
    skuPrefix: "STRIDE-DEMO-CRTE",
    priceMinor: 9500,
  },
] as const;

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for the seed.");
  }

  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 15_000 }),
  });

  try {
    await db.$queryRaw`SELECT 1`;
    await db.$transaction(async (tx) => {
      for (const entry of catalog) {
        const category = await tx.category.upsert({
          where: { slug: entry.category.slug },
          create: entry.category,
          update: {},
        });
        const product = await tx.product.upsert({
          where: { slug: entry.slug },
          create: {
            categoryId: category.id,
            slug: entry.slug,
            name: entry.name,
            description: entry.description,
            brand: "STRIDE",
            status: "ACTIVE",
            currency: "USD",
          },
          update: {},
        });

        await tx.productVariant.createMany({
          data: [7, 8, 9, 10, 11, 12].map((size) => ({
            productId: product.id,
            sku: `${entry.skuPrefix}-${size}`,
            size: `US ${size}`,
            colorway: entry.colorway,
            priceMinor: entry.priceMinor,
            inventory: 20,
          })),
          skipDuplicates: true,
        });
      }
    }, { timeout: 30_000 });

    const products = await db.product.findMany({
      where: { slug: { in: catalog.map(({ slug }) => slug) } },
      select: { _count: { select: { variants: true } } },
    });
    console.log(`Database connected. Seed catalog has ${products.length} products and ${products.reduce((sum, product) => sum + product._count.variants, 0)} variants.`);
  } finally {
    await db.$disconnect();
  }
}

seed().catch((error: unknown) => {
  if (!process.env.DATABASE_URL) {
    console.error("Seed requires DATABASE_URL in the environment or .env.");
  } else {
    const code = typeof error === "object" && error !== null && "code" in error
      && typeof error.code === "string" && /^P\d{4}$/.test(error.code)
      ? ` (${error.code})`
      : "";
    console.error(`Database seed failed${code}. Check connectivity and migration status.`);
  }
  process.exitCode = 1;
});
