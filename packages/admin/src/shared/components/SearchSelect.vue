<script setup lang="ts">
import { computed, ref, type ComponentPublicInstance } from "vue";
import { useI18n } from "vue-i18n";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxList,
  InputGroup,
  InputGroupAddon,
} from "tenoncms/admin/ui/vue";
import Icon from "./Icon.vue";

// A button that opens a list with a search field. The `trigger` slot holds a `ComboboxTrigger` with `:ref="trigger"`,
// the default slot the items. `anchor`: what the list lines up with, by default the trigger.
const props = defineProps<{
  itemToLabel: (value: string) => string;
  anchor?: HTMLElement | null;
  required?: boolean;
  disabled?: boolean;
  /** The words of the search field and of a search without a result. By default "Search" and "No matches". */
  placeholder?: string;
  empty?: string;
  contentClass?: string;
  /** Test ids of the list and its search field. */
  testids?: { content: string; search: string };
}>();
const model = defineModel<string | null>({ required: true });
const open = defineModel<boolean>("open", { default: false });
const { t } = useI18n();

const query = ref("");
const button = ref<HTMLElement | null>(null);
const trigger = (part: unknown) => {
  button.value = ((part as ComponentPublicInstance | null)?.$el as HTMLElement) ?? null;
};
const target = computed(() => props.anchor ?? button.value);
</script>

<template>
  <Combobox
    v-model:query="query"
    v-model:open="open"
    :value="model"
    :item-to-label="itemToLabel"
    :required="required"
    :disabled="disabled"
    auto-highlight="always"
    @value-change="(value) => (model = value as string | null)"
    @open-change="(on: boolean) => on && (query = '')"
    @open-change-complete="(on: boolean) => !on && button?.focus()"
  >
    <slot name="trigger" :trigger="trigger" />
    <ComboboxContent
      :anchor="target"
      align="start"
      :class="contentClass"
      :data-testid="testids?.content"
    >
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" class="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
        <ComboboxInput
          autofocus
          :placeholder="placeholder ?? t('nav.search')"
          :aria-label="placeholder ?? t('nav.search')"
          :data-testid="testids?.search"
        />
      </InputGroup>
      <ComboboxEmpty>{{ empty ?? t("common.noMatches") }}</ComboboxEmpty>
      <ComboboxList><slot /></ComboboxList>
    </ComboboxContent>
  </Combobox>
</template>
