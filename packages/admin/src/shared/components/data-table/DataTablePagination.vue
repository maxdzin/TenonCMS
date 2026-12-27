<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import {
  DataTablePagination,
  type DataTablePaginationLabels,
  type DataTablePaginationPart,
} from "tenoncms/admin/ui/vue";
import { PAGE_SIZE } from "./data-table";

// The kit's pagination in the admin's language. `total`: the number of rows on all pages. `sizes`: the page sizes to
// choose from, none for a fixed size.
defineProps<{ total: number; sizes?: readonly number[] }>();
const page = defineModel<number>("page", { default: 1 });
const pageSize = defineModel<number>("pageSize", { default: PAGE_SIZE });
const { t } = useI18n();

const labels = computed<DataTablePaginationLabels>(() => ({
  range: (range) => t("table.range", range),
  pages: t("table.pages"),
  previous: t("table.previous"),
  next: t("table.next"),
  pageSize: t("table.pageSize"),
  perPage: (count) => t("table.perPage", { count }),
}));
const testids = {
  range: "range",
  previous: "page-prev",
  next: "page-next",
  "page-size": "page-size",
};
const testid = (part: DataTablePaginationPart, number?: number) => ({
  "data-testid": part === "page" ? `page-${number}` : testids[part],
});
</script>

<template>
  <DataTablePagination
    v-model:page="page"
    v-model:page-size="pageSize"
    :total="total"
    :sizes="sizes"
    :labels="labels"
    :part-attrs="testid"
    data-testid="pagination"
  />
</template>
