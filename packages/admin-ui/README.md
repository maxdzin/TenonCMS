# UI kit

The look of Tenon's admin on top of [UI SDK](https://ui-sdk.dev), for the admin itself and for extensions. It is built into `tenoncms` as `tenoncms/admin/ui/vue`, `tenoncms/admin/ui/react`, `tenoncms/admin/ui/web` and `tenoncms/admin/ui/theme.css`.

**Experimental.** UI SDK is in beta, so names and props can change between versions.

## Use it

- [docs/guide.md](docs/guide.md): build a page and a field, first in Nuxt, then with React and plain JavaScript.
- [docs/reference.md](docs/reference.md): every component with its props, classes and tokens.

The build joins both into `llms.txt`, so a coding agent finds them in the installed package: `node_modules/tenoncms/dist/admin/ui/llms.txt`. `src/docs.test.ts` fails when the reference misses an export.

The stats page of the example plugin does the same with elements, Vue and React: `packages/plugins/src/example/admin/{html,vue,react}`.

## How it is built

| Path                     | What it does                                                              |
| ------------------------ | ------------------------------------------------------------------------- |
| `src/styles/<part>.css`  | The look of one component. The only place that knows it.                  |
| `src/styles/theme.css`   | Maps the public tokens to Tailwind. The admin uses it too.                |
| `src/look.ts`            | The look props (`variant`, `size`) that every framework shares.           |
| `src/<framework>/styled` | Adds the kit's class to a UI SDK part and turns look props into `data-*`. |
| `src/<framework>/<part>` | One component: UI SDK's part, its class, its looks.                       |
| `src/contract/`          | One spec per component. Every framework runs it.                          |
| `src/vue/panes.ts`       | The widths and folding of a row of panes.                                 |
| `src/vue/table-model.ts` | The order after a press on a header, and the page numbers.                |
| `src/web/`               | Defines the elements, and gives their parts the classes (`classes.ts`).   |
| `tenon-tags.ts`          | Renames UI SDK's `ui-*` tags to `tenon-*`, in the build and in tests.     |

- `Pane` and `DataTable` have logic of their own and exist in Vue only. Their look and the lists inside work everywhere.
- The kit knows nothing about the admin: no translations, routes or API. The admin's `shared/components/` wraps `Pane` and `DataTable` with its texts and links.
- The admin compiles `src/styles` with its own Tailwind, so a style change needs an admin build.
- `@ui-sdk/*` is pinned to an exact version and bundled with its types, so hosts do not install it. `vue` and `react` stay the host's.
- The build writes one file per component, and a `package.json` with `sideEffects` next to them, where only `web/` has any. Bundlers need both to leave out unused components: in a single file, importing a Button brings everything.
- `classes.ts` uses `providePartAttributes`, which UI SDK marks as experimental. It reports a submenu trigger as a plain trigger, so `menu.css` also matches the tag `tenon-menu-sub-trigger`.
- A popup enters and leaves with transitions on `data-starting-style` and `data-ending-style` (`popup.css`).
- The bundle has UI SDK's production code, so its development warnings do not reach extension authors.
- `:where()` around variants and sizes keeps them as weak as the base class. Otherwise they win over states like focus.

## Add a component

1. Read its page in `node_modules/@ui-sdk/vue/docs/components/`. The skill for agents is `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`.
2. Write `src/contract/<part>.contract.ts`, call it in `contracts.test.ts` of each framework, and see it fail. A contract describes a tree of parts once, and `render-contract` turns it into Vue, React or elements.
3. Add the CSS file, import it in `src/styles/index.css`, and add the component to each framework and to `docs/reference.md`.
4. Annotate each exported component with its type, or the build cannot write its declaration.
