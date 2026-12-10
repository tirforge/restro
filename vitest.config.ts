import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.spec.ts"],
    // Specs mock the repositories, but importing a service can still load
    // `lib/prisma.ts`, which throws at import time without DATABASE_URL.
    // Supply a dummy default so `npm test` works on a clean checkout with
    // no `.env`; a real DATABASE_URL from the shell is preserved. No test
    // connects to this database.
    env: {
      DATABASE_URL:
        process.env.DATABASE_URL ||
        "postgresql://user:password@localhost:5432/ElitaleRestro_test",
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
