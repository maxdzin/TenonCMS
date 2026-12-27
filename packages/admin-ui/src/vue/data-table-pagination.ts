import { computed, defineComponent, h, useModel, type PropType } from "vue";
import { Button } from "./button";
import { NativeSelect } from "./native-select";
import { pageItems } from "./table-model";

/** The texts of a pagination. */
export interface DataTablePaginationLabels {
  /** What the page shows, like "1–50 of 312". */
  range: (range: { from: number; to: number; total: number }) => string;
  pages: string;
  previous: string;
  next: string;
  pageSize: string;
  /** An entry of the page sizes, like "50 per page". */
  perPage: (count: number) => string;
}

export interface DataTablePaginationProps {
  /** The number of rows on all pages. Nothing shows without any. */
  total: number;
  /**
   * The current page, from 1.
   * @defaultValue 1
   */
  page?: number;
  /**
   * How many rows a page has.
   * @defaultValue 50
   */
  pageSize?: number;
  /** The page sizes to choose from. Without them the size is fixed. */
  sizes?: readonly number[];
  /** More attributes for a control, like a test id. For a page button, `page` is its number. */
  partAttrs?: (part: DataTablePaginationPart, page?: number) => Record<string, unknown>;
  /** English by default. */
  labels?: DataTablePaginationLabels;
}

export type DataTablePaginationPart = "range" | "previous" | "page" | "next" | "page-size";

const LABELS: DataTablePaginationLabels = {
  range: ({ from, to, total }) => `${from}–${to} of ${total}`,
  pages: "Pages",
  previous: "Previous page",
  next: "Next page",
  pageSize: "Rows per page",
  perPage: (count) => `${count} per page`,
};

/** The range of rows on the page, buttons for the pages and a choice of page sizes. */
export const DataTablePagination: {
  new (): {
    $props: DataTablePaginationProps & {
      "onUpdate:page"?: (page: number) => void;
      "onUpdate:pageSize"?: (size: number) => void;
    };
  };
} = /* @__PURE__ */ defineComponent({
  name: "DataTablePagination",
  props: {
    total: { type: Number, required: true },
    page: { type: Number, default: 1 },
    pageSize: { type: Number, default: 50 },
    sizes: Array as PropType<readonly number[]>,
    partAttrs: Function as PropType<(part: DataTablePaginationPart, page?: number) => object>,
    labels: { type: Object as PropType<DataTablePaginationLabels>, default: () => LABELS },
  },
  emits: ["update:page", "update:pageSize"],
  setup(props) {
    const page = useModel(props, "page");
    const pageSize = useModel(props, "pageSize");
    const pages = computed(() => Math.max(1, Math.ceil(props.total / pageSize.value)));

    const range = () =>
      props.labels.range({
        from: (page.value - 1) * pageSize.value + 1,
        to: Math.min(page.value * pageSize.value, props.total),
        total: props.total,
      });
    const turn = (by: -1 | 1) => {
      const part = by < 0 ? "previous" : "next";
      return h(Button, {
        class: `tn-data-table-pagination-${part}`,
        variant: "ghost",
        size: "icon-xs",
        "aria-label": props.labels[part],
        disabled: by < 0 ? page.value <= 1 : page.value >= pages.value,
        onClick: () => (page.value += by),
        ...props.partAttrs?.(part),
      });
    };
    const item = (entry: number | "…", index: number) => {
      if (entry === "…") return h("span", { key: `gap-${index}`, "aria-hidden": "true" }, "…");
      const attrs = {
        key: entry,
        size: "icon-xs",
        variant: entry === page.value ? "secondary" : "ghost",
        "aria-current": entry === page.value ? "page" : undefined,
        onClick: () => (page.value = entry),
        ...props.partAttrs?.("page", entry),
      } as const;
      return h(Button, attrs, () => String(entry));
    };
    const numbers = () =>
      h("nav", { "aria-label": props.labels.pages }, [
        turn(-1),
        pageItems(page.value, pages.value).map(item),
        turn(1),
      ]);
    const size = () =>
      h(
        NativeSelect,
        {
          size: "sm",
          modelValue: String(pageSize.value),
          "aria-label": props.labels.pageSize,
          "onUpdate:modelValue": (value: unknown) => (pageSize.value = Number(value)),
          ...props.partAttrs?.("page-size"),
        },
        () =>
          props.sizes!.map((count) =>
            h("option", { key: count, value: count }, props.labels.perPage(count)),
          ),
      );

    return () =>
      props.total
        ? h("div", { class: "tn-data-table-pagination" }, [
            h("span", { ...props.partAttrs?.("range") }, range()),
            pages.value > 1 ? numbers() : null,
            props.sizes?.length ? size() : null,
          ])
        : null;
  },
}) as never;
