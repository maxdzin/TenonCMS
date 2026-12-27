<script setup lang="ts">
import { computed, inject, ref, useTemplateRef, watch, type ComponentPublicInstance } from "vue";
import { useI18n } from "vue-i18n";
import { slugify, SLUG_PATTERN } from "@/shared/api";
import { useRelationTargets } from "@/modules/documents/composables/useRelationTargets";
import { ownerKey } from "@/modules/documents/fields";
import type { FieldProps } from "./types";
import FieldFrame from "./FieldFrame.vue";
import SearchSelect from "@/shared/components/SearchSelect.vue";
import WithTooltip from "@/shared/components/WithTooltip.vue";
import {
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
} from "tenoncms/admin/ui/vue";

const props = defineProps<FieldProps<"slug">>();
const model = defineModel<any>();
const { t } = useI18n();
// A new document's slug follows its `from` field until the editor edits the slug. Saved slugs never change, so URLs stay stable.
const edited = ref(false);
const slug = props.field;
if (slug.from) {
  const from = slug.from;
  watch(
    () => props.siblings.data[from],
    (text) => {
      if (props.isNew && !edited.value) model.value = slugify(String(text ?? ""));
    },
  );
}

// A pasted text becomes a slug as a whole, so the field never holds an invalid one.
function paste(event: ClipboardEvent) {
  event.preventDefault();
  const input = event.target as HTMLInputElement;
  const text = event.clipboardData?.getData("text") ?? "";
  const value = input.value;
  model.value = slugify(
    value.slice(0, input.selectionStart ?? value.length) +
      text +
      value.slice(input.selectionEnd ?? value.length),
  );
  edited.value = true;
}

// With `parent`, the prefix is the selected parent's path, e.g. `/about/`, and picks the parent.
const relation = slug.parent ? props.siblings.fields[slug.parent] : undefined;
const parent = relation?.type === "relation" ? slug.parent : undefined;
const locked = relation?.type === "relation" && !!relation.readOnly;
const owner = inject(ownerKey, undefined);
const targets = relation?.type === "relation" ? useRelationTargets(relation.collection) : undefined;
const pages = computed(() =>
  (targets?.docs.value ?? []).map((doc) => {
    const path = doc[slug.path ?? "path"];
    return {
      value: doc.id as string,
      path: typeof path === "string" ? path.replace(/\/$/, "") : "",
      title: targets!.title(doc),
      translated: targets!.isTranslated(doc),
    };
  }),
);
const parentId = computed(() => (parent ? props.siblings.data[parent] : undefined));
const prefix = computed(
  () => `${pages.value.find((p) => p.value === parentId.value)?.path ?? ""}/`,
);
// A parent without a version in the active language would put another language into the path.
// A page MUST NOT move below itself. The server's `validParent` hook enforces it, too.
const choices = computed(() => {
  const id = owner?.value && "id" in owner.value ? owner.value.id : undefined;
  const own = pages.value.find((p) => p.value === id)?.path;
  return pages.value.filter(
    (p) =>
      p.translated && p.value !== id && !(own && (p.path === own || p.path.startsWith(`${own}/`))),
  );
});
function pick(id: string | null) {
  if (parent) props.siblings.data[parent] = id || null;
}
const pathOf = (id: string) => pages.value.find((p) => p.value === id)?.path || "/";
// The list opens below the whole input, not below the prefix in it.
const group = useTemplateRef<ComponentPublicInstance>("group");
</script>

<template>
  <FieldFrame v-bind="props" v-slot="{ id, attrs, invalid }">
    <InputGroup ref="group" class="h-9 rounded-md">
      <InputGroupAddon class="ml-0.5 rounded-l-sm has-[>button]:ml-0.5" data-testid="slug-prefix">
        <SearchSelect
          v-if="parent"
          :model-value="(parentId as string | null) ?? ''"
          :item-to-label="pathOf"
          :anchor="group?.$el"
          :disabled="locked"
          @update:model-value="pick"
        >
          <template #trigger="{ trigger }">
            <WithTooltip v-slot="{ props: tip }" :label="t('slug.changeParent')" side="top">
              <ComboboxTrigger
                v-bind="tip"
                :ref="trigger"
                :aria-label="t('slug.changeParent')"
                data-testid="slug-parent-trigger"
                data-variant="ghost"
                class="tn-button text-muted-foreground hover:text-foreground aria-expanded:text-foreground h-auto cursor-pointer p-0 font-normal hover:bg-transparent dark:hover:bg-transparent"
              >
                {{ prefix }}
              </ComboboxTrigger>
            </WithTooltip>
          </template>
          <ComboboxItem
            v-for="p in [{ value: '', path: '', title: t('slug.topLevel') }, ...choices]"
            :key="p.value"
            :value="p.value"
            :label="`${p.path || '/'} ${p.title}`"
            data-testid="slug-parent-option"
          >
            {{ p.path || "/" }}
            <span class="text-muted-foreground min-w-0 flex-1 truncate text-right">{{
              p.title
            }}</span>
            <ComboboxItemIndicator />
          </ComboboxItem>
        </SearchSelect>
        <template v-else>/</template>
      </InputGroupAddon>
      <Input
        :id="id"
        :model-value="model ?? ''"
        v-bind="attrs"
        data-testid="slug-input"
        :pattern="SLUG_PATTERN"
        :aria-invalid="invalid"
        @update:model-value="model = $event"
        @input="edited = true"
        @paste="paste"
      />
    </InputGroup>
  </FieldFrame>
</template>
