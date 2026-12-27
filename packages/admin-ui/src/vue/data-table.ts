import {
  computed,
  defineComponent,
  h,
  ref,
  useModel,
  type ComponentPublicInstance,
  type PropType,
  type VNodeChild,
} from "vue";
import { Button } from "./button";
import { Checkbox, CheckboxIndicator } from "./checkbox";
import { Skeleton } from "./skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { nextSort } from "./table-model";

type Row = Record<string, any>;

export interface DataTableColumn {
  key: string;
  label: string;
  /** The header sorts on click. */
  sortable?: boolean;
  /** Classes of the header and the cells, e.g. a width. */
  class?: string;
}

/** The names of a table's controls for screen readers. */
export interface DataTableLabels {
  selectAll: string;
  /** For a row without a `rowLabel`. */
  selectRow: string;
  rowActions: string;
}

/** An element of the table that `partAttrs` can add to. */
export type DataTablePart = "table" | "select-all" | "head" | "sort" | "row" | "select";

export interface DataTableProps<R extends Row> {
  columns: DataTableColumn[];
  rows: R[];
  /**
   * The field that identifies a row.
   * @defaultValue "id"
   */
  rowKey?: string;
  /** `key` or `-key`, `undefined` for `defaultSort`. */
  sort?: string;
  /** The order without a `sort`. */
  defaultSort?: string;
  /** Shows a checkbox in each row. */
  selectable?: boolean;
  /** The keys of the selected rows. */
  selected?: string[];
  /** The name of a row for screen readers, e.g. its title. */
  rowLabel?: (row: R) => string;
  loading?: boolean;
  /** A click on a row emits `open`. */
  clickable?: boolean;
  /** Headers move by drag and drop or with Alt and an arrow key. */
  reorderable?: boolean;
  /**
   * More attributes for an element inside the table, like a test id or a handler.
   * @param key The key of the column or the row. Empty for the table and its "select all".
   * @param index The position of the column or the row.
   */
  partAttrs?: (part: DataTablePart, key: string, index: number) => Record<string, unknown>;
  /** English by default. */
  labels?: DataTableLabels;
}

const LABELS: DataTableLabels = {
  selectAll: "Select all rows",
  selectRow: "Select row",
  rowActions: "Row actions",
};
const LOADING_ROWS = 8;

// A click on a control in the row does its own thing.
const CONTROLS = "a, button, input, [role=checkbox], [role=menu]";

/** A table that sorts, selects and opens its rows. The owner loads the rows, also after a new sort. */
export const DataTable: {
  new <R extends Row>(
    props: DataTableProps<R>,
  ): {
    $props: DataTableProps<R> & {
      "onUpdate:sort"?: (sort: string | undefined) => void;
      "onUpdate:selected"?: (keys: string[]) => void;
      onOpen?: (row: R) => void;
      /** The keys of the columns in their new order. */
      onReorder?: (keys: string[]) => void;
    };
    $slots: {
      [cell: `cell-${string}`]: (slot: { row: R; value: any }) => VNodeChild;
      /** The controls at the end of a row, like a menu. */
      menu?: (slot: { row: R }) => VNodeChild;
      /** Shows instead of the rows when there are none. */
      empty?: () => VNodeChild;
    };
    /** The element that holds the rows. */
    body: HTMLElement | undefined;
  };
} = /* @__PURE__ */ defineComponent({
  name: "DataTable",
  props: {
    columns: { type: Array as PropType<DataTableColumn[]>, required: true },
    rows: { type: Array as PropType<Row[]>, required: true },
    rowKey: { type: String, default: "id" },
    sort: String,
    defaultSort: { type: String, default: "" },
    selectable: Boolean,
    selected: { type: Array as PropType<string[]>, default: () => [] },
    rowLabel: Function as PropType<(row: Row) => string>,
    loading: Boolean,
    clickable: Boolean,
    reorderable: Boolean,
    partAttrs: Function as PropType<
      (part: DataTablePart, key: string, index: number) => Record<string, unknown>
    >,
    labels: { type: Object as PropType<DataTableLabels>, default: () => LABELS },
  },
  emits: ["update:sort", "update:selected", "open", "reorder"],
  setup(props, { slots, emit, expose }) {
    const sort = useModel(props, "sort");
    const selected = useModel(props, "selected");
    const body = ref<ComponentPublicInstance>();
    expose({
      get body() {
        return body.value?.$el as HTMLElement | undefined;
      },
    });

    const idOf = (row: Row) => String(row[props.rowKey]);
    const more = (part: DataTablePart, key = "", index = 0) => props.partAttrs?.(part, key, index);
    const effective = computed(() => sort.value ?? props.defaultSort);
    const span = computed(
      () => props.columns.length + (props.selectable ? 1 : 0) + (slots.menu ? 1 : 0),
    );

    function direction(key: string): "ascending" | "descending" | "none" {
      if (effective.value === key) return "ascending";
      if (effective.value === `-${key}`) return "descending";
      return "none";
    }

    const allSelected = computed<boolean | "indeterminate">(() => {
      const chosen = props.rows.filter((row) => selected.value.includes(idOf(row))).length;
      if (chosen === 0) return false;
      return chosen === props.rows.length ? true : "indeterminate";
    });
    const toggleAll = () => {
      selected.value = allSelected.value === true ? [] : props.rows.map(idOf);
    };
    const toggle = (id: string, on: boolean | "indeterminate") => {
      selected.value =
        on === true ? [...selected.value, id] : selected.value.filter((key) => key !== id);
    };

    // The column takes the place of `target`, so it lands after a column to its right and before one to its left.
    const dragged = ref<string>();
    const over = ref<string>();
    function move(key: string, target: number): void {
      const keys = props.columns.map((column) => column.key);
      const from = keys.indexOf(key);
      if (from === target || target < 0 || target >= keys.length) return;
      keys.splice(from, 1);
      keys.splice(target, 0, key);
      emit("reorder", keys);
    }
    const dropSide = (index: number) => {
      if (!dragged.value || over.value !== props.columns[index]?.key) return undefined;
      const from = props.columns.findIndex((column) => column.key === dragged.value);
      return from < index ? "after" : "before";
    };
    const dragHandlers = (key: string, index: number) => ({
      draggable: true,
      "aria-keyshortcuts": "Alt+ArrowLeft Alt+ArrowRight",
      onDragstart(e: DragEvent) {
        dragged.value = key;
        e.dataTransfer?.setData("text/plain", key);
      },
      onDragover(e: DragEvent) {
        if (!dragged.value) return;
        e.preventDefault();
        over.value = key;
      },
      onDragleave() {
        if (over.value === key) over.value = undefined;
      },
      onDrop(e: DragEvent) {
        e.preventDefault();
        const from = dragged.value;
        dragged.value = over.value = undefined;
        if (from) move(from, index);
      },
      onDragend() {
        dragged.value = over.value = undefined;
      },
      onKeydown(e: KeyboardEvent) {
        const by = e.altKey ? { ArrowLeft: -1, ArrowRight: 1 }[e.key] : undefined;
        if (!by) return;
        e.preventDefault();
        move(key, index + by);
      },
    });

    const checkbox = (attrs: Record<string, unknown>) =>
      h(Checkbox, attrs, () => h(CheckboxIndicator));

    const head = (column: DataTableColumn, index: number) => {
      const { key, label, sortable } = column;
      const attrs = {
        key,
        class: column.class,
        "aria-sort": sortable ? direction(key) : undefined,
        // Without a button in it, the header itself takes the focus.
        tabindex: props.reorderable && !sortable ? 0 : undefined,
        "data-dragging": dragged.value === key ? "" : undefined,
        "data-drop": dropSide(index),
        ...(props.reorderable && dragHandlers(key, index)),
        ...more("head", key, index),
      };
      if (!sortable) return h(TableHead, attrs, () => label);

      const button = {
        class: "tn-data-table-sort",
        variant: "ghost",
        size: "xs",
        "data-direction": direction(key),
        onClick: () => (sort.value = nextSort(effective.value, key, props.defaultSort)),
        ...more("sort", key, index),
      } as const;
      return h(TableHead, attrs, () => h(Button, button, () => label));
    };

    const header = () =>
      h(TableHeader, () =>
        h(TableRow, () => [
          props.selectable
            ? h(TableHead, { class: "tn-data-table-select" }, () =>
                checkbox({
                  checked: allSelected.value,
                  disabled: !props.rows.length,
                  "aria-label": props.labels.selectAll,
                  onCheckedChange: toggleAll,
                  ...more("select-all"),
                }),
              )
            : null,
          props.columns.map(head),
          slots.menu
            ? h(TableHead, { class: "tn-data-table-menu" }, () =>
                h("span", { class: "sr-only" }, props.labels.rowActions),
              )
            : null,
        ]),
      );

    const row = (data: Row, index: number) => {
      const id = idOf(data);
      const isSelected = selected.value.includes(id);
      const attrs = {
        key: id,
        "data-selected": isSelected ? "" : undefined,
        "data-clickable": props.clickable ? "" : undefined,
        onClick(e: MouseEvent) {
          if (props.clickable && !(e.target as HTMLElement).closest(CONTROLS)) emit("open", data);
        },
        ...more("row", id, index),
      };
      const select = () =>
        h(TableCell, { class: "tn-data-table-select" }, () =>
          checkbox({
            class: "tn-data-table-row-control",
            checked: isSelected,
            "aria-label": props.rowLabel?.(data) ?? props.labels.selectRow,
            "data-visible": selected.value.length ? "" : undefined,
            onCheckedChange: (on: boolean | "indeterminate") => toggle(id, on),
            ...more("select", id, index),
          }),
        );
      const cell = ({ key, class: className }: DataTableColumn) =>
        h(TableCell, { key, class: className }, () => {
          const slot = slots[`cell-${key}`];
          return slot ? slot({ row: data, value: data[key] }) : data[key];
        });
      const menu = () =>
        h(TableCell, { class: "tn-data-table-menu" }, () =>
          h("div", { class: "tn-data-table-row-control" }, slots.menu!({ row: data })),
        );
      return h(TableRow, attrs, () => [
        props.selectable ? select() : null,
        props.columns.map(cell),
        slots.menu ? menu() : null,
      ]);
    };

    const placeholder = () =>
      Array.from({ length: LOADING_ROWS }, (_, n) =>
        h(TableRow, { key: n, class: "tn-data-table-loading" }, () =>
          Array.from({ length: span.value }, (__, cell) =>
            h(TableCell, { key: cell }, () => h(Skeleton)),
          ),
        ),
      );
    const nothing = () =>
      h(TableRow, { key: "empty", class: "tn-data-table-loading" }, () =>
        h(TableCell, { colspan: span.value, class: "tn-data-table-empty" }, () =>
          h("div", slots.empty?.()),
        ),
      );
    const rows = () => {
      if (props.rows.length) return props.rows.map(row);
      return props.loading ? placeholder() : nothing();
    };

    return () =>
      h(TableContainer, () =>
        h(Table, { class: "tn-data-table", "aria-busy": props.loading, ...more("table") }, () => [
          header(),
          h(
            TableBody,
            { ref: body, "data-loading": props.loading && props.rows.length ? "" : undefined },
            rows,
          ),
        ]),
      );
  },
}) as never;
