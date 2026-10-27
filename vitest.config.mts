import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Mirrors the `@/*` -> `./*` path alias in tsconfig.json so tests can
    // import modules with the same specifiers the app and components use.
    // This config is loaded as ESM (hence `.mts`), where `__dirname` does not
    // exist; `import.meta.dirname` would be shorter but needs Node 20.11 and
    // the project's floor is 18.18.
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
});
