import { readFile, writeFile } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { defineConfig } from "tsdown";
import { tenonTags } from "./tenon-tags.ts";

// Bundled with its types, so hosts install no `@ui-sdk/*`. As dependencies, its adapters would ask every Vue project
// for React and every React project for Vue.
const bundled = /^@ui-sdk\//;

// Importing an element defines it, so bundlers MUST keep those files.
const manifest = { type: "module", sideEffects: ["./web/*.mjs"] };

const OUT = "../core/dist/admin/ui";

/** The docs for coding agents: one file, so that an agent in a host's project needs nothing else. */
async function writeAgentDocs(): Promise<void> {
  const pages = await Promise.all(
    ["guide.md", "reference.md"].map((page) => readFile(`docs/${page}`, "utf8")),
  );
  const text = pages.join("\n").replaceAll("(reference.md)", "(#ui-kit-reference)");
  await writeFile(`${OUT}/llms.txt`, text);
}

// Ships inside `tenoncms` as `tenoncms/admin/ui/<framework>`, so core MUST build first: its build empties `dist`.
export default defineConfig({
  // One file per component. With `sideEffects` next to them, bundlers leave out the unused ones. In a single
  // file they cannot: UI SDK relies on the same flag, so its code has no marks inside a file.
  entry: [
    "src/{vue,react,web}/*.{ts,tsx}",
    "!src/**/*.test.{ts,tsx}",
    "!src/**/styled.{ts,tsx}",
    "!src/web/classes.ts",
    "!src/**/render-contract.{ts,tsx}",
  ],
  outDir: OUT,
  plugins: [tenonTags()],
  // The host's own Vue and React. Never bundled: components MUST run in the renderer of the extension.
  deps: {
    neverBundle: (id: string, importer?: string) =>
      !!importer && !/^[.#]/.test(id) && !isAbsolute(id) && !bundled.test(id),
  },
  // The code that defines elements stays in `web/`, the only folder that `manifest` protects.
  outputOptions: {
    chunkFileNames: ({ moduleIds }) =>
      moduleIds.some((id) => /[\\/]web[\\/]/.test(id))
        ? "web/[name]-[hash].mjs"
        : "[name]-[hash].mjs",
  },
  platform: "neutral",
  fixedExtension: true,
  dts: true,
  // UI SDK's React files start with "use client". The admin renders only in the browser, so nothing is lost.
  inputOptions: {
    onLog(level, log, handler) {
      if (log.code !== "MODULE_LEVEL_DIRECTIVE") handler(level, log);
    },
  },
  onSuccess: async () => {
    await writeFile(`${OUT}/package.json`, `${JSON.stringify(manifest)}\n`);
    await writeAgentDocs();
  },
  copy: [
    { from: "src/styles/theme.css", to: OUT },
    {
      from: "node_modules/@ui-sdk/core/LICENSE",
      to: OUT,
      rename: "LICENSE-ui-sdk",
    },
  ],
});
