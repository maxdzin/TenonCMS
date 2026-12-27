<script setup lang="ts">
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  ToolbarButton,
} from "tenoncms/admin/ui/vue";
import type { AdminBarContext } from "../../../core/src/admin/index.d.ts";
// Deep per-icon import, an exception to the lazy `Icon.vue` rule: the bar MUST NOT load Icon.vue's chunk with every icon for its own glyphs.
import ChevronDown from "@lucide/vue/dist/esm/icons/chevron-down.mjs";
import { barText } from "./messages";

const props = defineProps<{ ctx: AdminBarContext }>();

const text = barText();
const perspectives = [
  { value: "drafts", label: text.drafts },
  { value: "published", label: text.published },
] as const;

const select = (value: unknown) => {
  const perspective = value as AdminBarContext["perspective"];
  if (perspective !== props.ctx.perspective) props.ctx.setPerspective(perspective);
};
</script>

<template>
  <Menu :modal="false">
    <ToolbarButton data-testid="admin-bar-perspective-trigger">
      <template #render="{ props: toolbar }">
        <MenuTrigger v-bind="toolbar" class="tn-button" data-variant="ghost" data-size="xs">
          <span
            :data-perspective="ctx.perspective"
            class="size-1.5 rounded-full data-[perspective=drafts]:bg-amber-500 data-[perspective=published]:bg-emerald-500"
            aria-hidden="true"
          />
          {{ ctx.perspective === "drafts" ? text.drafts : text.published }}
          <ChevronDown class="text-muted-foreground" />
        </MenuTrigger>
      </template>
    </ToolbarButton>
    <MenuContent :side="ctx.position.startsWith('top-') ? 'bottom' : 'top'" align="start">
      <MenuRadioGroup :value="ctx.perspective" @value-change="select">
        <MenuRadioItem
          v-for="p in perspectives"
          :key="p.value"
          :value="p.value"
          class="py-1 text-xs"
        >
          {{ p.label }}
          <MenuItemIndicator />
        </MenuRadioItem>
      </MenuRadioGroup>
    </MenuContent>
  </Menu>
</template>
