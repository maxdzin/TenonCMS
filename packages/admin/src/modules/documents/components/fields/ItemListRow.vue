<script setup lang="ts">
import { computed, inject, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { Field } from "@/shared/api";
import { itemFields } from "../../../../../../core/src/schema/traversal/item-fields";
import { active, focusKey, structureKey } from "@/modules/documents/fields";
import { blockOf, itemTitle, type Item, nestedLists } from "@/modules/documents/items";
import { injectItemTree, useItemNames } from "@/modules/documents/composables/useItemTree";
import Icon from "@/shared/components/Icon.vue";
import {
  Button,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "tenoncms/admin/ui/vue";
import FieldInput from "../FieldInput.vue";
import FieldLayout from "./FieldLayout.vue";
import ItemOutlineDialog from "./ItemOutlineDialog.vue";

const props = defineProps<{
  item: Item;
  field: Extract<Field, { type: "array" | "blocks" }>;
  root: Record<string, unknown>;
  label: string;
  path: string;
  open: boolean;
  first: boolean;
  last: boolean;
  full: boolean;
  isNew?: boolean;
  errors?: Record<string, string>;
}>();
const emit = defineEmits<{
  "update:open": [value: boolean];
  dragStart: [event: DragEvent];
  dragEnd: [];
  move: [offset: number];
  duplicate: [];
  remove: [];
}>();
const { t } = useI18n();
const fields = computed(() => itemFields(props.field, props.item));
const block = computed(() => blockOf(props.field, props.item));
const title = computed(() => itemTitle(props.item, props.field));
const tree = injectItemTree();
const { targetName } = useItemNames();
const nested = computed(() => nestedLists(props.field, props.item, props.path).length > 0);
const outline = ref(false);
const structure = inject(structureKey, undefined);
const untranslated = computed(() => !!structure?.value.untranslated.has(props.item.id));

// The site's `edit()` on the item itself scrolls to its row. The list opens the row; a field in it focuses itself.
// Watches the element too: a row that mounts with a matching path has no element yet when setup runs.
const row = useTemplateRef<{ $el: HTMLElement }>("row");
const focus = inject(focusKey, undefined);
watch(
  () => [focus?.value, row.value] as const,
  ([target, el]) => {
    if (!focus || target !== props.path || !el) return;
    focus.value = null;
    el.$el.scrollIntoView({ block: "start", behavior: "smooth" });
  },
  { flush: "post" },
);

// Computed only once the "Move to" menu renders.
const targets = computed(() =>
  tree.targets({ path: props.path, item: props.item, field: props.field }),
);
</script>

<template>
  <Collapsible ref="row" :open="open" @update:open="emit('update:open', $event)">
    <div class="flex items-center gap-1 p-2">
      <span
        class="text-muted-foreground flex size-8 shrink-0 cursor-grab items-center justify-center"
        :draggable="!field.readOnly"
        aria-hidden="true"
        @dragstart="emit('dragStart', $event)"
        @dragend="emit('dragEnd')"
      >
        <Icon name="grip-vertical" />
      </span>
      <CollapsibleTrigger
        class="group/trigger hover:bg-muted dark:hover:bg-muted/50 flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-sm px-2 text-left text-sm font-medium"
      >
        <Icon
          name="chevron-right"
          class="text-muted-foreground transition-transform group-data-open/trigger:rotate-90"
        />
        <Icon v-if="block?.icon" :name="block!.icon!" />
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="flex min-w-0 items-center gap-1.5">
            <span class="truncate">{{ title || label }}</span>
            <span
              v-if="untranslated"
              class="bg-muted text-muted-foreground shrink-0 rounded-sm px-1 text-xs font-normal"
              >{{ t("common.notTranslated") }}</span
            >
          </span>
          <span v-if="title" class="text-muted-foreground truncate text-xs">{{ label }}</span>
        </span>
      </CollapsibleTrigger>
      <Button
        v-if="nested"
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="t('items.outline', { name: label })"
        :title="t('items.outline', { name: label })"
        @click="outline = true"
      >
        <Icon name="list-tree" />
      </Button>
      <ItemOutlineDialog
        v-if="nested"
        v-model:open="outline"
        :item="item"
        :field="field"
        :path="path"
        :label="title || label"
      />
      <Menu>
        <MenuTrigger
          class="tn-button"
          data-variant="ghost"
          data-size="icon-sm"
          :aria-label="t('items.actions', { name: label })"
          :disabled="field.readOnly"
        >
          <Icon name="ellipsis" />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem :disabled="first" @select="emit('move', -1)">
            <Icon name="arrow-up" />{{ t("common.moveUp") }}
          </MenuItem>
          <MenuItem :disabled="last" @select="emit('move', 1)">
            <Icon name="arrow-down" />{{ t("common.moveDown") }}
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>
              <Icon name="corner-down-right" />{{ t("items.moveTo") }}
            </MenuSubTrigger>
            <MenuSubContent class="max-h-80 overflow-y-auto">
              <MenuItem
                v-for="target in targets"
                :key="target.path"
                :style="{ paddingLeft: `${0.5 + target.depth * 0.75}rem` }"
                @select="tree.moveTo(path, target.path, target.index)"
              >
                <span class="truncate">{{ targetName(target) }}</span>
              </MenuItem>
              <MenuItem v-if="!targets.length" disabled>
                {{ t("items.noTargets") }}
              </MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuItem :disabled="full" @select="emit('duplicate')">
            <Icon name="copy" />{{ t("items.duplicate") }}
          </MenuItem>
          <MenuItem @select="tree.open.clear()">
            <Icon name="chevrons-down-up" />{{ t("items.collapseAll") }}
          </MenuItem>
          <MenuSeparator />
          <MenuItem destructive @select="emit('remove')">
            <Icon name="trash" />{{ t("common.remove") }}
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
    <CollapsiblePanel class="border-border border-t px-5 py-6">
      <p v-if="!fields" class="text-muted-foreground text-sm">
        {{ t("items.unknownBlock", { type: item.blockType }) }}
      </p>
      <FieldLayout
        v-else
        :fields="fields!"
        :layout="field.type === 'blocks' ? block : field"
        :show="(_, f) => active(f, root, item)"
        :path="path"
        :errors="errors"
      >
        <template #field="{ name: key, field: child }">
          <FieldInput
            v-model="item[key]"
            :name="key"
            :field="child"
            :root="root"
            :siblings="{ fields: fields!, data: item }"
            :is-new="isNew"
            :path="`${path}.${key}`"
            :errors="errors"
          />
        </template>
      </FieldLayout>
    </CollapsiblePanel>
  </Collapsible>
</template>
