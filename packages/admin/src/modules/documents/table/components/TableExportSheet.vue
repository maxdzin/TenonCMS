<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useLocale } from "@/shared";
import Icon from "@/shared/components/Icon.vue";
import { localeLabel } from "@/shared/locale";
import {
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  NativeSelect,
  SheetDescription,
  SheetTitle,
} from "tenoncms/admin/ui/vue";
import { useCsvSeparator } from "@/shared/composables/useCsvSeparator";
import type { ExportChoice, ExportScope } from "@/modules/documents/table/export";
import ChoiceCards from "./ChoiceCards.vue";
import SideSheet from "@/shared/components/SideSheet.vue";

// `total`, `page`, `selected`: the counts of all results, the rows on the page and the selected rows.
// `columns`: the counts of the visible columns and of all fields.
// `locale`: the language of the list, `undefined` for a collection without languages.
// `status`: the text of the button while an export runs.
const props = defineProps<{
  total: number;
  page: number;
  selected: number;
  columns: { visible: number; all: number };
  locale?: string;
  status?: string;
}>();
const open = defineModel<boolean>("open", { required: true });
const emit = defineEmits<{ export: [choice: ExportChoice] }>();
const { t } = useI18n();
const { locales } = useLocale();

const separator = useCsvSeparator();
const scope = ref<ExportScope>("all");
const fields = ref<ExportChoice["fields"]>("visible");
const values = ref<ExportChoice["values"]>("display");
const locale = ref(props.locale);
watch(open, (isOpen) => {
  if (!isOpen) return;
  scope.value = props.selected ? "selected" : "all";
  locale.value = props.locale;
});

const scopes = computed(() =>
  (
    [
      ["all", props.total],
      ["page", props.page],
      ["selected", props.selected],
    ] as const
  )
    .filter(([value, count]) => value !== "selected" || count > 0)
    .map(([value, count]) => ({
      value,
      label: t(`table.scope.${value}`),
      hint: t("table.rowCount", { count }, count),
    })),
);
const fieldOptions = computed(() =>
  (["visible", "all"] as const).map((value) => ({
    value,
    label: t(`table.fields.${value}`),
    hint: t("table.columnCount", { count: props.columns[value] }, props.columns[value]),
  })),
);
const valueOptions = computed(() =>
  (["display", "raw"] as const).map((value) => ({
    value,
    label: t(`table.values.${value}`),
    hint: t(`table.values.${value}Hint`),
  })),
);

const submit = () =>
  emit("export", {
    scope: scope.value,
    fields: fields.value,
    values: values.value,
    locale: locale.value,
    separator: separator.value,
  });
</script>

<template>
  <SideSheet v-model:open="open" class="w-full gap-0 sm:max-w-md" data-testid="export-sheet">
    <div class="tn-sheet-header border-border border-b pr-12">
      <SheetTitle>{{ t("table.exportCsv") }}</SheetTitle>
      <SheetDescription>{{ t("table.exportText") }}</SheetDescription>
    </div>
    <form
      id="table-export"
      class="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-6"
      @submit.prevent="submit"
    >
      <ChoiceCards
        v-model="scope"
        :legend="t('table.exportRows')"
        name="export-scope"
        :options="scopes"
      />
      <ChoiceCards
        v-model="fields"
        :legend="t('table.columns')"
        name="export-fields"
        :options="fieldOptions"
      />
      <ChoiceCards
        v-model="values"
        :legend="t('table.values.legend')"
        name="export-values"
        :options="valueOptions"
      />
      <Field v-if="locale && locales.length > 1">
        <FieldLabel for="export-locale">{{ t("table.language") }}</FieldLabel>
        <NativeSelect
          id="export-locale"
          v-model="locale"
          class="w-full"
          data-testid="export-locale"
        >
          <option v-for="l in locales" :key="l" :value="l">
            {{ localeLabel(l) }}
          </option>
        </NativeSelect>
        <FieldDescription>{{ t("table.languageHint") }}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel for="export-separator">{{ t("table.separator") }}</FieldLabel>
        <Input
          id="export-separator"
          v-model="separator"
          maxlength="1"
          placeholder=","
          autocomplete="off"
          class="font-mono"
          data-testid="export-separator"
          @focus="($event.target as HTMLInputElement).select()"
        />
        <FieldDescription>{{ t("table.separatorHint") }}</FieldDescription>
      </Field>
    </form>
    <div class="tn-sheet-footer border-border border-t">
      <Button
        type="submit"
        form="table-export"
        class="tabular-nums"
        :disabled="!!status"
        data-testid="export-submit"
      >
        <Icon :name="status ? 'loader-circle' : 'download'" :class="status && 'animate-spin'" />
        {{ status ?? t("table.export") }}
      </Button>
    </div>
  </SideSheet>
</template>
