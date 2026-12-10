import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { resolveSeedAdmin } from "../src/lib/seed-admin";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to your .env file.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

// SEED_ADMIN_PHONE / SEED_ADMIN_NAME / SEED_ADMIN_EMAIL override the dev
// default; in production SEED_ADMIN_PHONE is required (see src/lib/seed-admin.ts).
const admin = resolveSeedAdmin(process.env);

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { phone: admin.phone },
    update: { name: admin.name, email: admin.email, role: "ADMIN" },
    create: {
      name: admin.name,
      phone: admin.phone,
      email: admin.email,
      role: "ADMIN",
    },
  });
  console.log(
    `✔ Admin ready: ${user.name} (${user.phone}) — role ${user.role}, id ${user.id}`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
