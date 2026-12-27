<script setup lang="ts">
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  ToolbarButton,
  ToolbarLink,
} from "tenoncms/admin/ui/vue";
import type { AdminBarContext, AdminBarItem } from "../../../core/src/admin/index.d.ts";
// Deep per-icon import, an exception to the lazy `Icon.vue` rule: the bar MUST NOT load Icon.vue's chunk with every icon for its own glyphs.
import ChevronDown from "@lucide/vue/dist/esm/icons/chevron-down.mjs";
import Themed from "@/shared/components/Themed.vue";
import Icon from "@/shared/components/Icon.vue";
import { computed } from "vue";
import { childKind, isBuiltIn, kind, type BarItem } from "./kind";
import { barText, itemLabel } from "./messages";
import MountItem from "./MountItem.vue";
import PerspectiveMenu from "./PerspectiveMenu.vue";

const props = defineProps<{ item: BarItem; ctx: AdminBarContext }>();
const text = barText();
const label = computed(() => itemLabel(props.item, props.ctx.mode, text));
</script>

<template>
  <PerspectiveMenu v-if="kind(item) === 'perspective'" :ctx />

  <!-- Plain HTML with the kit's classes: a component would load UI SDK on the site's pages for one switch. -->
  <label
    v-else-if="kind(item) === 'edit'"
    class="flex shrink-0 items-center gap-1.5 px-2 text-xs font-medium"
  >
    {{ label }}
    <ToolbarButton
      role="switch"
      data-testid="admin-bar-edit-switch"
      :aria-label="label"
      class="tn-switch scale-75"
      :aria-checked="ctx.edit"
      :data-checked="ctx.edit || undefined"
      @click="ctx.setEdit(!ctx.edit)"
    >
      <span class="tn-switch-thumb" :data-checked="ctx.edit || undefined" />
    </ToolbarButton>
  </label>

  <MountItem v-else-if="kind(item) === 'mount'" :mount="item.mount!" :ctx />

  <Menu v-else-if="kind(item) === 'menu'" :modal="false">
    <ToolbarButton data-testid="admin-bar-menu-trigger">
      <template #render="{ props: toolbar }">
        <MenuTrigger v-bind="toolbar" class="tn-button" data-variant="ghost" data-size="xs">
          <Icon v-if="item.icon" :name="item.icon" />
          {{ label }}
          <ChevronDown class="text-muted-foreground" />
        </MenuTrigger>
      </template>
    </ToolbarButton>
    <MenuContent
      data-testid="admin-bar-menu"
      :side="ctx.position.startsWith('top-') ? 'bottom' : 'top'"
      align="start"
      class="w-auto"
      :side-offset="12"
    >
      <template v-for="child in item.children" :key="child.id">
        <MountItem v-if="childKind(child) === 'mount'" :mount="child.mount!" :ctx />
        <MenuItem v-else class="py-1 text-xs" @select="child.onClick?.()">
          <template v-if="childKind(child) === 'link'" #render="{ props: menuItem }">
            <a v-bind="menuItem" :href="child.href">
              <Icon v-if="child.icon" :name="child.icon" />
              {{ text.label(child.label) }}
            </a>
          </template>
          <Icon v-if="child.icon" :name="child.icon" />
          {{ text.label(child.label) }}
        </MenuItem>
      </template>
    </MenuContent>
  </Menu>

  <ToolbarLink
    v-else-if="kind(item) === 'link'"
    class="tn-button"
    :href="item.href"
    :aria-label="isBuiltIn(item, 'dashboard') ? (ctx.name ?? 'tenoncms') : label"
    data-variant="ghost"
    data-size="xs"
  >
    <Themed
      v-if="isBuiltIn(item, 'dashboard') && (ctx.icon || ctx.logo)"
      :src="(ctx.icon || ctx.logo)!"
      class="size-5 object-contain"
    />
    <Themed v-else-if="isBuiltIn(item, 'dashboard')" alt="" class="size-3" />
    <Icon v-else-if="item.icon" :name="item.icon" />
    <span
      :class="
        ctx.mode === 'preview-tab'
          ? 'max-w-24 pl-1 whitespace-normal sm:max-w-none'
          : ['max-w-28 truncate pl-1', isBuiltIn(item, 'dashboard') && 'max-sm:hidden']
      "
      >{{ isBuiltIn(item, "dashboard") ? (ctx.name ?? "tenoncms") : label }}</span
    >
  </ToolbarLink>

  <ToolbarButton
    v-else
    class="tn-button"
    data-variant="ghost"
    data-size="xs"
    :aria-label="isBuiltIn(item, 'dashboard') ? (ctx.name ?? 'tenoncms') : label"
    @click="item.onClick?.()"
  >
    <Themed
      v-if="isBuiltIn(item, 'dashboard') && (ctx.icon || ctx.logo)"
      :src="(ctx.icon || ctx.logo)!"
      class="size-5 object-contain"
    />
    <Themed v-else-if="isBuiltIn(item, 'dashboard')" alt="" class="size-3" />
    <Icon v-else-if="item.icon" :name="item.icon" />
    <span class="max-w-28 truncate" :class="isBuiltIn(item, 'dashboard') && 'max-sm:hidden'">{{
      isBuiltIn(item, "dashboard") ? (ctx.name ?? "tenoncms") : label
    }}</span>
  </ToolbarButton>
</template>
