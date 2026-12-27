/**
 * Renames UI SDK's elements from `ui-*` to `tenon-*`, for the build and the tests.
 *
 * A tag can be defined once on a page, and a host may use UI SDK's own elements. Its `createParts` takes other tag
 * names, but leaves out options of menus and dialogs, like `container`.
 */
export function tenonTags() {
  return {
    name: "tenon-tags",
    transform(code: string, id: string) {
      if (!/@ui-sdk[\\/]web[\\/]dist[\\/].*\.(js|d\.ts)$/.test(id.split("?")[0])) return;
      return { code: code.replace(/\bui-(?!sdk)/g, "tenon-"), map: null };
    },
  };
}
