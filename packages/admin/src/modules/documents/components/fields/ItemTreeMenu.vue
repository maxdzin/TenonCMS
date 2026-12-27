<script setup lang="ts">
import { computed, inject } from "vue";
import { structureKey } from "@/modules/documents/fields";
import { useI18n } from "vue-i18n";
import { type Item, type ListField, nestedLists, treeRow } from "@/modules/documents/items";
import {
  injectItemTree,
  type MoveTarget,
  useItemNames,
} from "@/modules/documents/composables/useItemTree";
import { injectLinks } from "@/modules/documents/composables/useLinks";
import Icon from "@/shared/components/Icon.vue";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "tenoncms/admin/ui/vue";

// The menu of a tree row. "Move to" is the keyboard path for drag and drop.
const props = defineProps<{
  item: Item;
  field: ListField;
  path: string;
  label: string;
  full: boolean;
}>();
const { t } = useI18n();
const tree = injectItemTree();
const links = injectLinks();
const { listName, treeItemName } = useItemNames();

const lists = computed(() => nestedLists(props.field, props.item, props.path));
const isFull = (list: { field: ListField; items: Item[] }) =>
  list.field.maxRows !== undefined && list.items.length >= list.field.maxRows;
// Computed only once the "Move to" menu renders.
const targets = computed(() =>
  tree.targets({ path: props.path, item: props.item, field: props.field }),
);
// Like a row, a target's owner is named by its title or its link's title, like "About › Children".
const targetName = (target: MoveTarget) => {
  const list = listName(target.field, target.key);
  if (!target.owner) return list;
  const { item, field, index } = target.owner;
  return `${treeRow(item, field, links.resolve).title || treeItemName(field, item, index)} › ${list}`;
};
const addChild = (list: { path: string; field: ListField }) =>
  tree.add(list.path, list.field, props.item);
const structure = inject(structureKey, undefined);
function remove() {
  if (structure?.value.synced && !confirm(t("structure.removeEverywhere"))) return;
  tree.remove(props.path);
}
</script>

<template>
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
      <MenuItem
        v-if="lists.length === 1"
        :disabled="isFull(lists[0]!) || lists[0]!.field.readOnly"
        @select="addChild(lists[0]!)"
      >
        <Icon name="plus" />{{ t("items.addChild") }}
      </MenuItem>
      <MenuSub v-else-if="lists.length > 1">
        <MenuSubTrigger><Icon name="plus" />{{ t("items.addChild") }}</MenuSubTrigger>
        <MenuSubContent>
          <MenuItem
            v-for="list in lists"
            :key="list.path"
            :disabled="isFull(list) || list.field.readOnly"
            @select="addChild(list)"
          >
            {{ listName(list.field, list.key) }}
          </MenuItem>
        </MenuSubContent>
      </MenuSub>
      <MenuItem :disabled="full" @select="tree.duplicate(path, item, field)">
        <Icon name="copy" />{{ t("items.duplicate") }}
      </MenuItem>
      <MenuSub>
        <MenuSubTrigger> <Icon name="corner-down-right" />{{ t("items.moveTo") }} </MenuSubTrigger>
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
      <MenuSeparator />
      <MenuItem destructive @select="remove">
        <Icon name="trash" />{{ t("common.delete") }}
      </MenuItem>
    </MenuContent>
  </Menu>
</template>
