import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import type { UserConfig } from "vite";
import { defineConfig } from "vitest/config";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "path";
import { iconGroups } from "./scripts/icon-groups.mjs";

const { version } = JSON.parse(
  readFileSync(new URL("../core/package.json", import.meta.url), "utf8"),
);
// A build outside a git checkout has no commit.
let commit = "";
try {
  commit = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
    .toString()
    .trim();
} catch {}

// The example dev server serves the API. `pnpm dev:<example>` sets CMS_URL.
const target = process.env.CMS_URL ?? "http://localhost:4321";

// Vue is bundled in. Hosts plug in through `mount(el)`, so no shared runtime is needed.
const bundle = (name: string, entry: string) => ({
  entry: { [name]: entry },
  formats: ["es" as const],
  fileName: () => `${name}.js`,
});

// The bar runs on the site's pages, where every byte counts. In one bundle with the admin, it would also load the parts of
// Vue and UI SDK that only the admin uses.
const bundles: Pick<UserConfig, "environments" | "builder"> = {
  environments: {
    client: { build: { lib: bundle("mount", "src/index.ts") } },
    bar: { consumer: "client", build: { lib: bundle("bar", "src/admin-bar/index.ts") } },
  },
  builder: {
    async buildApp({ build, environments }) {
      await build(environments.client!);
      await build(environments.bar!);
    },
  },
};

export default defineConfig(({ command }) => ({
  plugins: [vue(), tailwindcss(), iconGroups(path.resolve(import.meta.dirname, "src"))],
  test: {
    css: { include: [/richtext\/style\.css/] },
    // What UI SDK needs from happy-dom. Its development warnings fail a test.
    setupFiles: ["../admin-ui/src/contract/setup.ts"],
  },
  // vue-i18n feature flags: Composition API only, no devtools in production.
  define: {
    __VUE_I18N_FULL_INSTALL__: false,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
    __TENON_VERSION__: JSON.stringify(version),
    __TENON_COMMIT__: JSON.stringify(commit),
    // The build MUST bundle Vue's production code. The admin bar runs on the host's pages, and a dev copy of Vue there
    // replaces the host's `__VUE_HMR_RUNTIME__`, so the host's components stop updating in its dev server.
    ...(command === "build" && { "process.env.NODE_ENV": JSON.stringify("production") }),
  },
  build: {
    outDir: "../core/dist/admin",
    emptyOutDir: false,
  },
  ...(command === "build" && bundles),
  css: {
    postcss: {
      plugins: [
        {
          // Chrome ignores `@property` in shadow roots, so the admin bar needs the fallbacks unconditionally.
          postcssPlugin: "unwrap-properties",
          AtRule: {
            supports(rule) {
              const parent = rule.parent;
              if (
                parent?.type === "atrule" &&
                "name" in parent &&
                parent.name === "layer" &&
                parent.params === "properties"
              )
                rule.replaceWith(rule.nodes ?? []);
            },
          },
        },
      ],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      // The kit by its public name, from the source, so that the admin needs no built kit.
      "tenoncms/admin/ui/vue": path.resolve(import.meta.dirname, "../admin-ui/src/vue/index.ts"),
      "tenoncms/admin/ui/theme.css": path.resolve(
        import.meta.dirname,
        "../admin-ui/src/styles/theme.css",
      ),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    // better-auth rejects requests whose origin differs from the API host.
    proxy: {
      "/_tenon": { target, changeOrigin: true, headers: { origin: target } },
    },
  },
}));
