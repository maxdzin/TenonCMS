<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Button, Input, PaneSearch } from "tenoncms/admin/ui/vue";
import Icon from "@/shared/components/Icon.vue";

// A search input that stays at the top of the pane while the list scrolls. The default slot holds controls at its end.
// It sticks only within its parent, so the parent MUST wrap the list as well. The pane's own content box is one screen
// tall and does not grow with the list.
defineProps<{ placeholder?: string }>();
const { t } = useI18n();
const query = defineModel<string>({ default: "" });
</script>

<template>
  <PaneSearch>
    <Icon name="search" class="text-muted-foreground text-sm" />
    <Input
      v-model="query"
      type="text"
      :placeholder="placeholder ?? t('pane.search')"
      :aria-label="placeholder ?? t('pane.search')"
      @keydown.esc="query = ''"
    />
    <Button
      v-if="query"
      variant="ghost"
      size="icon-xs"
      class="text-muted-foreground hover:text-foreground shrink-0"
      :aria-label="t('pane.clearSearch')"
      @click="query = ''"
    >
      <Icon name="x" class="text-xs" />
    </Button>
    <slot />
  </PaneSearch>
</template>
