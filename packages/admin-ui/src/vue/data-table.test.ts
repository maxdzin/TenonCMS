// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, defineComponent, h, nextTick, reactive, type App } from "vue";
import { DataTable } from "./data-table";
import { DataTablePagination } from "./data-table-pagination";

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});

const COLUMNS = [
  { key: "name", label: "Name", sortable: true },
  { key: "size", label: "Size" },
];
const ROWS = [
  { id: "a", name: "Ada", size: 1 },
  { id: "b", name: "Bo", size: 2 },
];

function mount(component: any, initial: Record<string, unknown>, slots = {}) {
  const props = reactive<Record<string, any>>({ ...initial });
  app = createApp(defineComponent(() => () => h(component, { ...props }, slots)));
  app.mount(document.body.appendChild(document.createElement("div")));
  return props;
}

const texts = (selector: string) =>
  [...document.querySelectorAll(selector)].map((el) => el.textContent);
const named = (name: string) => document.querySelector<HTMLElement>(`[aria-label="${name}"]`)!;

it("shows a cell's value, or what its slot renders", () => {
  mount(
    DataTable,
    { columns: COLUMNS, rows: ROWS },
    { "cell-size": ({ value }: any) => `${value} kB` },
  );
  expect(texts("td")).toEqual(["Ada", "1 kB", "Bo", "2 kB"]);
});

it("asks for the next order on a press on a sortable header", async () => {
  const props = mount(DataTable, { columns: COLUMNS, rows: ROWS });
  props["onUpdate:sort"] = (sort: string) => (props.sort = sort);
  await nextTick();
  const button = document.querySelector<HTMLElement>("th button")!;
  const header = document.querySelector("th")!;

  button.click();
  await nextTick();
  expect([props.sort, header.ariaSort ?? header.getAttribute("aria-sort")]).toEqual([
    "name",
    "ascending",
  ]);

  button.click();
  await nextTick();
  expect(props.sort).toBe("-name");
});

it("selects one row and all rows", async () => {
  const props = mount(DataTable, {
    columns: COLUMNS,
    rows: ROWS,
    selectable: true,
    selected: [],
    rowLabel: (row: { name: string }) => row.name,
  });
  props["onUpdate:selected"] = (keys: string[]) => (props.selected = keys);
  await nextTick();

  named("Bo").click();
  await nextTick();
  expect(props.selected).toEqual(["b"]);
  expect(named("Select all rows").getAttribute("aria-checked")).toBe("mixed");

  named("Select all rows").click();
  await nextTick();
  expect(props.selected).toEqual(["a", "b"]);
});

it("opens a row, but not from a control in it", async () => {
  const opened: string[] = [];
  mount(
    DataTable,
    { columns: COLUMNS, rows: ROWS, clickable: true, onOpen: (row: any) => opened.push(row.id) },
    { menu: () => h("button", { class: "more" }, "More") },
  );
  document.querySelector<HTMLElement>(".more")!.click();
  document.querySelector<HTMLElement>("tbody td")!.click();
  expect(opened).toEqual(["a"]);
});

it("moves a column with Alt and an arrow key", () => {
  const orders: string[][] = [];
  mount(DataTable, {
    columns: COLUMNS,
    rows: ROWS,
    reorderable: true,
    onReorder: (keys: string[]) => orders.push(keys),
  });
  const press = (key: string, altKey: boolean) =>
    document
      .querySelector("th")!
      .dispatchEvent(new KeyboardEvent("keydown", { key, altKey, bubbles: true }));
  press("ArrowRight", false);
  press("ArrowLeft", true);
  press("ArrowRight", true);
  expect(orders).toEqual([["size", "name"]]);
});

it("shows the empty slot without rows, and placeholders while the first ones load", async () => {
  const props = mount(DataTable, { columns: COLUMNS, rows: [] }, { empty: () => "Nothing yet" });
  expect(texts("tbody")).toEqual(["Nothing yet"]);

  props.loading = true;
  await nextTick();
  expect(texts("tbody")).toEqual([""]);
  expect(document.querySelector("table")!.getAttribute("aria-busy")).toBe("true");
});

it("turns the pages and stops at the ends", async () => {
  const props = mount(DataTablePagination, { total: 120, page: 1 });
  props["onUpdate:page"] = (page: number) => (props.page = page);
  await nextTick();
  expect(document.body.textContent).toContain("1–50 of 120");
  expect((named("Previous page") as HTMLButtonElement).disabled).toBe(true);

  named("Next page").click();
  await nextTick();
  named("Next page").click();
  await nextTick();
  expect(document.body.textContent).toContain("101–120 of 120");
  expect((named("Next page") as HTMLButtonElement).disabled).toBe(true);
});
