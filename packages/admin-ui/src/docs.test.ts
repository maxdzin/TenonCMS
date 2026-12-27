import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import * as react from "./react/index";
import { BUTTON_LOOK, SWITCH_LOOK } from "./look";
import * as vue from "./vue/index";

const read = (name: string) => readFileSync(join(import.meta.dirname, "../docs", name), "utf8");
const reference = read("reference.md");
const named = new Set(reference.match(/[A-Za-z]+/g));

test("the reference names every export of the Vue and React kits", () => {
  const exports = [...Object.keys(vue), ...Object.keys(react)];
  expect(exports.filter((name) => !named.has(name))).toEqual([]);
});

test("the reference names the look props", () => {
  expect([...BUTTON_LOOK, ...SWITCH_LOOK].filter((name) => !named.has(name))).toEqual([]);
});

test("the guides import only what the kit exports", () => {
  const imports = [
    ...`${read("guide.md")}${reference}`.matchAll(
      /import \{([^}]+)\} from "tenoncms\/admin\/ui\/(vue|react)"/g,
    ),
  ];
  expect(imports.length).toBeGreaterThan(3);
  for (const [, names = "", framework] of imports) {
    const kit = framework === "vue" ? vue : react;
    for (const name of names.split(",").map((part) => part.trim())) {
      if (name) expect(Object.keys(kit)).toContain(name);
    }
  }
});
