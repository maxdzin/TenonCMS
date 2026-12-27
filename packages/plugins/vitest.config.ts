import { fileURLToPath } from "node:url";
import Vue from "unplugin-vue/vite";
import { defineConfig } from "vitest/config";
import { tenonTags } from "../admin-ui/tenon-tags.ts";

const core = (path: string) => fileURLToPath(new URL(`../core/src/${path}`, import.meta.url));

const ui = (path: string) => fileURLToPath(new URL(`../admin-ui/src/${path}`, import.meta.url));

// Tests run against the source of core and the UI kit, so they need no build.
export default defineConfig({
  plugins: [Vue(), tenonTags()],
  resolve: {
    // One Vue and one React for the plugin and the kit, as in the build.
    dedupe: ["vue", "react", "react-dom"],
    alias: [
      { find: /^tenoncms\/richtext$/, replacement: core("richtext/index.ts") },
      { find: /^tenoncms$/, replacement: core("index.ts") },
      { find: /^tenoncms\/client$/, replacement: core("client/index.ts") },
      { find: /^tenoncms\/libsql$/, replacement: core("integrations/libsql/index.ts") },
      { find: /^tenoncms\/presets$/, replacement: core("presets/index.ts") },
      { find: /^tenoncms\/admin$/, replacement: core("admin/config.ts") },
      { find: /^tenoncms\/admin\/vue$/, replacement: core("admin/vue/vue.ts") },
      { find: /^tenoncms\/admin\/react$/, replacement: core("admin/react/react.ts") },
      { find: /^tenoncms\/admin\/ui\/(vue|react|web)$/, replacement: ui("$1/index.ts") },
      { find: /^tenoncms\/admin\/ui\/web\/(.+)$/, replacement: ui("web/$1.ts") },
      { find: /^tenoncms\/admin\/bar$/, replacement: core("admin/bar.d.ts") },
      { find: /^tenoncms\/media\/default$/, replacement: core("media/default.ts") },
      { find: "#tenon/client-registry", replacement: core("admin/empty-registry.ts") },
    ],
  },
  // Only inlined modules run through `tenonTags`.
  test: { server: { deps: { inline: [/@ui-sdk\/web/] } } },
});
