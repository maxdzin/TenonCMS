import { defineConfig } from "vitest/config";
import { tenonTags } from "./tenon-tags.ts";

export default defineConfig({
  plugins: [tenonTags()],
  test: {
    environment: "happy-dom",
    setupFiles: ["src/contract/setup.ts"],
    // Only inlined modules run through `tenonTags`.
    server: { deps: { inline: [/@ui-sdk\/web/] } },
  },
});
