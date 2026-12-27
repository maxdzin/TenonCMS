<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import Icon from "@/shared/components/Icon.vue";
import SearchSelect from "@/shared/components/SearchSelect.vue";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  CheckboxIndicator,
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  Radio,
  RadioGroup,
  RadioIndicator,
  Toggle,
  ToggleGroup,
} from "tenoncms/admin/ui/vue";

// One value of `options`, or an array of them with `many`. The default slot sits next to a single dropdown.
const props = defineProps<{
  id: string;
  options: { value: string; label: string }[];
  many?: boolean;
  appearance?: "dropdown" | "list" | "buttons";
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}>();
const model = defineModel<any>();
const { t } = useI18n();
const values = computed<string[]>(() => model.value ?? []);
const label = (v: string) => props.options.find((o) => o.value === v)?.label ?? v;
const open = ref(false);
</script>

<template>
  <ToggleGroup
    v-if="appearance === 'buttons'"
    :id="id"
    :multiple="many"
    :deselectable="!required"
    variant="outline"
    size="lg"
    :value="many ? values : model ? [model] : []"
    :disabled="disabled"
    :aria-invalid="invalid"
    class="max-w-full flex-wrap"
    @update:value="(v) => (model = many ? v : (v[0] ?? null))"
  >
    <Toggle v-for="o in options" :key="o.value" :value="o.value">
      {{ o.label }}
    </Toggle>
  </ToggleGroup>
  <CheckboxGroup
    v-else-if="appearance === 'list' && many"
    :id="id"
    :value="values"
    :disabled="disabled"
    class="gap-3 py-1"
    @update:value="(v) => (model = v)"
  >
    <label v-for="o in options" :key="o.value" class="flex min-h-6 items-center gap-3 text-sm">
      <Checkbox :value="o.value" :aria-invalid="invalid"><CheckboxIndicator /></Checkbox>
      {{ o.label }}
    </label>
  </CheckboxGroup>
  <RadioGroup
    v-else-if="appearance === 'list'"
    :id="id"
    :value="model ?? null"
    :required="required"
    class="gap-3 py-1"
    :disabled="disabled"
    @update:value="(v) => (model = v)"
  >
    <label v-for="o in options" :key="o.value" class="flex min-h-6 items-center gap-3 text-sm">
      <Radio :value="o.value" :aria-invalid="invalid"><RadioIndicator /></Radio>
      {{ o.label }}
    </label>
  </RadioGroup>
  <Combobox
    v-else-if="many"
    v-model:open="open"
    multiple
    auto-highlight
    :value="values"
    :item-to-label="label"
    :disabled="disabled"
    @value-change="(v) => (model = v)"
  >
    <ComboboxChips :aria-invalid="invalid">
      <ComboboxChip v-for="v in values" :key="v" :value="v">
        {{ label(v) }}
        <ComboboxChipRemove :aria-label="`${t('common.remove')} ${label(v)}`" />
      </ComboboxChip>
      <ComboboxInput :id="id" :aria-invalid="invalid" @click="open = true" />
      <Icon name="chevron-down" class="text-muted-foreground mx-1 size-4 shrink-0" />
    </ComboboxChips>
    <ComboboxContent>
      <ComboboxEmpty>{{ t("common.noMatches") }}</ComboboxEmpty>
      <ComboboxList>
        <ComboboxItem v-for="o in options" :key="o.value" :value="o.value" :label="o.label">
          {{ o.label }}
          <ComboboxItemIndicator />
        </ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
  <div v-else class="flex gap-2">
    <SearchSelect
      :model-value="model ?? null"
      :item-to-label="label"
      :required="required"
      :disabled="disabled"
      @update:model-value="(v) => (model = v)"
    >
      <template #trigger="{ trigger }">
        <ComboboxTrigger
          :id="id"
          :ref="trigger"
          :aria-invalid="invalid"
          class="tn-button min-w-0 flex-1 justify-between font-normal"
          data-variant="outline"
        >
          <span class="truncate">{{ model ? label(model) : "" }}</span>
          <Icon name="chevrons-up-down" class="text-muted-foreground" />
        </ComboboxTrigger>
      </template>
      <ComboboxItem v-for="o in options" :key="o.value" :value="o.value" :label="o.label">
        {{ o.label }}
        <ComboboxItemIndicator />
      </ComboboxItem>
    </SearchSelect>
    <slot />
    <Button
      v-if="!required && model && !disabled"
      type="button"
      variant="ghost"
      size="icon"
      :aria-label="t('common.clear')"
      @click="model = null"
    >
      <Icon name="x" />
    </Button>
  </div>
</template>
