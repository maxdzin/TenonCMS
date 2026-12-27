// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, defineComponent, h, nextTick, ref, type App } from "vue";
import { Pane, providePanes, usePaneElement, usePaneExpansion } from "./pane";

let app: App | undefined;
let resizeRow: (width: number) => Promise<void>;

vi.stubGlobal(
  "ResizeObserver",
  class {
    constructor(report: (entries: unknown[]) => void) {
      resizeRow = (width) => {
        report([{ contentRect: { width } }]);
        return nextTick();
      };
    }
    observe() {}
    disconnect() {}
  },
);

afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  localStorage.clear();
});

async function mount(panes: { title: string; [prop: string]: unknown }[], slots = {}) {
  let row!: ReturnType<typeof providePanes>;
  app = createApp(
    defineComponent(() => {
      const el = ref<HTMLElement>();
      row = providePanes(el);
      return () =>
        h(
          "div",
          { ref: el },
          panes.map((props) => h(Pane, { key: props.title, ...props }, slots)),
        );
    }),
  );
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  return row;
}

const pane = (index: number) => document.querySelectorAll("section")[index]!;
const button = (name: string) => document.querySelector<HTMLElement>(`button[title="${name}"]`)!;

it("collapses a pane and expands it again", async () => {
  await mount([{ title: "Posts" }, { title: "Post" }]);

  button("Collapse Posts").click();
  await nextTick();
  expect(pane(0).style.width).toBe("44px");

  button("Expand Posts").click();
  await nextTick();
  expect(pane(0).style.width).toBe("300px");
});

it("collapses the leftmost panes when the row gets too narrow, never the last one", async () => {
  await mount([{ title: "A" }, { title: "B" }, { title: "C" }]);

  await resizeRow(700);
  expect([0, 1, 2].map((i) => pane(i).style.width)).toEqual(["44px", "300px", "300px"]);

  await resizeRow(645);
  expect([0, 1, 2].map((i) => pane(i).style.width)).toEqual(["44px", "300px", "300px"]);
});

it("keeps the last open pane open", async () => {
  await mount([{ title: "A" }]);
  button("Collapse A").click();
  await nextTick();

  expect(pane(0).style.width).toBe("300px");
});

it("shows one pane at a time on a small screen, with a way back", async () => {
  const row = await mount([{ title: "A" }, { title: "B" }]);
  await resizeRow(400);
  expect([pane(0).style.display, pane(1).style.display]).toEqual(["none", ""]);

  document.querySelector<HTMLElement>('[aria-label="Back"]')!.click();
  await nextTick();
  expect([pane(0).style.display, pane(1).style.display]).toEqual(["", "none"]);

  row.showLast();
  await nextTick();
  expect([pane(0).style.display, pane(1).style.display]).toEqual(["none", ""]);
});

it("gives its content the expansion and its own element", async () => {
  let expansion: ReturnType<typeof usePaneExpansion>;
  let element: ReturnType<typeof usePaneElement>;
  const Content = defineComponent(() => {
    expansion = usePaneExpansion();
    element = usePaneElement();
    return () => null;
  });
  await mount([{ title: "A" }], { default: () => h(Content) });
  expect(element?.value).toBe(pane(0));

  expansion!.toggleExpand();
  await nextTick();
  expect(pane(0).dataset.expanded).toBe("");
});

it("resizes from the left edge and stops at min and max", async () => {
  await mount([{ title: "A", handle: "left", width: 320 }]);
  const edge = document.querySelector<HTMLElement>('[aria-label="Resize A"]')!;
  edge.setPointerCapture = () => {};
  const drag = (by: number) => {
    edge.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0 }));
    edge.dispatchEvent(new PointerEvent("pointermove", { clientX: by }));
    edge.dispatchEvent(new PointerEvent("pointerup"));
    return nextTick();
  };

  await drag(-30);
  expect(pane(0).style.width).toBe("350px");
  await drag(-500);
  expect(pane(0).style.width).toBe("400px");
  await drag(500);
  expect(pane(0).style.width).toBe("300px");
});

it("fails with a reason outside a row", () => {
  const lonely = createApp({ render: () => h(Pane, { title: "A" }) });
  lonely.config.warnHandler = () => {};
  expect(() => lonely.mount(document.createElement("div"))).toThrow("providePanes()");
});
