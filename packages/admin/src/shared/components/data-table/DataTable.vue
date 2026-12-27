<script setup lang="ts" generic="Row extends Record<string, any>">
import { computed, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";
import { DataTable, type DataTableColumn, type DataTablePart } from "tenoncms/admin/ui/vue";
import { useSortableRows } from "@/shared/composables/useSortableRows";

// The kit's table in the admin's language, with rows that move: with `movable`, each row it allows is dragged anywhere,
// or goes one up or down with Alt and an arrow key while a control in it has the focus. `move` gets its old and new
// index.
const props = defineProps<{
  columns: DataTableColumn[];
  rows: Row[];
  rowKey?: string;
  selectable?: boolean;
  /** The name of a row for screen readers, e.g. its title. */
  rowLabel?: (row: Row) => string;
  loading?: boolean;
  clickable?: boolean;
  defaultSort?: string;
  reorderable?: boolean;
  movable?: (row: Row) => boolean;
}>();
const sort = defineModel<string | undefined>("sort");
const selected = defineModel<string[]>("selected", { default: () => [] });
const emit = defineEmits<{
  open: [row: Row];
  reorder: [keys: string[]];
  move: [from: number, to: number];
}>();
defineSlots<{
  [cell: `cell-${string}`]: (props: { row: Row; value: any }) => any;
  menu?: (props: { row: Row }) => any;
  empty?: () => any;
}>();
const { t } = useI18n();

const table = useTemplateRef<{ body?: HTMLElement }>("table");
const { step } = useSortableRows(
  () => (props.movable ? table.value?.body : undefined),
  (from, to) => emit("move", from, to),
);

const labels = computed(() => ({
  selectAll: t("table.selectAll"),
  selectRow: t("table.selectRow"),
  rowActions: t("table.rowActions"),
}));

function partAttrs(part: DataTablePart, key: string, index: number) {
  const testid = { "data-testid": key ? `${part}-${key}` : part };
  if (part !== "row" || !props.movable?.(props.rows[index]!)) return testid;
  return {
    ...testid,
    "data-drag-handle": true,
    "aria-keyshortcuts": "Alt+ArrowUp Alt+ArrowDown",
    onKeydown: (e: KeyboardEvent) => step(e, index),
  };
}
</script>

<template>
  <DataTable
    ref="table"
    v-model:sort="sort"
    v-model:selected="selected"
    :columns="columns"
    :rows="rows"
    :row-key="rowKey"
    :selectable="selectable"
    :row-label="rowLabel"
    :loading="loading"
    :clickable="clickable"
    :default-sort="defaultSort"
    :reorderable="reorderable"
    :labels="labels"
    :part-attrs="partAttrs"
    @open="emit('open', $event)"
    @reorder="emit('reorder', $event)"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]="slot">
      <slot :name="name as any" v-bind="slot as any" />
    </template>
  </DataTable>
</template>
