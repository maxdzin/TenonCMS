<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { type Item, type ListField, nestedLists } from "@/modules/documents/items";
import { useItemNames } from "@/modules/documents/composables/useItemTree";
import PaneDialog from "@/shared/components/pane/PaneDialog.vue";
import ItemOutline from "./ItemOutline.vue";

// The tree of the lists inside one item. Items move by drag and drop, also across depths.
defineProps<{ item: Item; field: ListField; path: string; label: string }>();
const open = defineModel<boolean>("open", { required: true });
const { t } = useI18n();
const { listName } = useItemNames();
</script>

<template>
  <PaneDialog
    v-model:open="open"
    :title="t('items.outline', { name: label })"
    class="max-h-[calc(100%-2rem)] grid-rows-[auto_minmax(0,1fr)] sm:max-w-lg"
  >
    <div class="-mx-1 overflow-y-auto px-1">
      <div v-for="list in nestedLists(field, item, path)" :key="list.path">
        <p class="text-muted-foreground py-1 text-xs">{{ listName(list.field, list.key) }}</p>
        <ItemOutline :field="list.field" :items="list.items" :path="list.path" />
      </div>
    </div>
  </PaneDialog>
</template>
