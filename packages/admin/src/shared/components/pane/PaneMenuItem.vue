<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, type RouterLinkProps } from "vue-router";
import {
  PaneMenuItemContent,
  PaneMenuItemEnd,
  PaneMenuItemIcon,
  PaneMenuItemLabel,
  PaneMenuItemSubtitle,
} from "tenoncms/admin/ui/vue";
import type { IconName } from "../../../../../core/src/admin/icons";
import Icon from "@/shared/components/Icon.vue";

// A row of the kit's pane menu. With `to` it is a `RouterLink`, else the element `as`.
const props = withDefaults(
  defineProps<{
    as?: string;
    to?: RouterLinkProps["to"];
    icon?: IconName;
    label?: string;
    subtitle?: string;
    active?: boolean;
  }>(),
  { as: "button" },
);
defineSlots<{ default?(): any; icon?(): any; subtitle?(): any; end?(): any }>();

const element = computed(() => {
  if (props.to) return { is: RouterLink, to: props.to };
  // Without a type, a button would submit the form around it.
  return props.as === "button" ? { is: "button", type: "button" } : { is: props.as };
});
</script>

<template>
  <component
    v-bind="element"
    :is="element.is"
    class="tn-pane-menu-item group/pane-menu-item"
    :data-active="active"
  >
    <PaneMenuItemIcon v-if="$slots.icon || icon">
      <slot name="icon"><Icon :name="icon!" class="text-xs opacity-70" /></slot>
    </PaneMenuItemIcon>
    <PaneMenuItemContent>
      <PaneMenuItemLabel>
        <slot>{{ label }}</slot>
      </PaneMenuItemLabel>
      <PaneMenuItemSubtitle>
        <slot name="subtitle">{{ subtitle }}</slot>
      </PaneMenuItemSubtitle>
    </PaneMenuItemContent>
    <PaneMenuItemEnd v-if="$slots.end"><slot name="end" /></PaneMenuItemEnd>
  </component>
</template>
