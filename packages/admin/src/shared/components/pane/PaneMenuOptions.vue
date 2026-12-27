<script lang="ts">
import type { PaneLayout, PaneSort } from "./types";

export interface PaneMenuOptionsProps {
  sorts: PaneSort[];
  defaultSort?: string;
  defaultLayout?: PaneLayout;
}
</script>
<script setup lang="ts">
import { useI18n } from "vue-i18n";
import Icon from "@/shared/components/Icon.vue";
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "tenoncms/admin/ui/vue";

const props = withDefaults(defineProps<PaneMenuOptionsProps>(), {
  defaultSort: (props) => props.sorts[0]?.value ?? "",
  defaultLayout: "normal",
});
const { t } = useI18n();
const sort = defineModel<string>("sort");
const layout = defineModel<PaneLayout>("layout");

const layouts = [
  { value: "compact", label: "pane.compact", icon: "rows-4" },
  { value: "normal", label: "pane.normal", icon: "rows-3" },
  { value: "detailed", label: "pane.detailed", icon: "rows-2" },
] as const;
</script>

<template>
  <Menu>
    <MenuTrigger
      class="tn-button"
      data-variant="ghost"
      data-size="icon-sm"
      :aria-label="t('pane.listOptions')"
      data-testid="pane-options"
    >
      <Icon name="ellipsis" />
    </MenuTrigger>
    <MenuContent align="end" class="w-52">
      <template v-if="sorts.length">
        <MenuRadioGroup v-model:value="sort">
          <MenuGroupLabel>{{ t("pane.sort") }}</MenuGroupLabel>
          <MenuRadioItem close-on-select v-for="s in sorts" :key="s.value" :value="s.value">
            {{ s.label }}
            <MenuItemIndicator />
          </MenuRadioItem>
        </MenuRadioGroup>
        <MenuItem
          v-if="sort !== defaultSort"
          @select="sort = defaultSort"
          class="text-muted-foreground hover:text-accent-foreground w-full cursor-pointer px-2 py-1.5 text-left text-xs underline transition-colors"
        >
          {{ t("pane.resetSort") }}
        </MenuItem>
        <MenuSeparator />
      </template>
      <MenuRadioGroup v-model:value="layout">
        <MenuGroupLabel>{{ t("pane.layout") }}</MenuGroupLabel>
        <MenuRadioItem close-on-select v-for="l in layouts" :key="l.value" :value="l.value">
          <Icon :name="l.icon" />
          {{ t(l.label) }}
          <MenuItemIndicator />
        </MenuRadioItem>
      </MenuRadioGroup>
      <MenuItem
        v-if="layout !== defaultLayout"
        @select="layout = defaultLayout"
        class="text-muted-foreground hover:text-accent-foreground w-full cursor-pointer px-2 py-1.5 text-left text-xs underline transition-colors"
      >
        {{ t("pane.resetView") }}
      </MenuItem>
      <slot />
    </MenuContent>
  </Menu>
</template>
