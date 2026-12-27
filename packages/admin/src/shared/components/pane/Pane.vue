<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Pane, type PaneProps } from "tenoncms/admin/ui/vue";

// The kit's pane in the admin's language.
const props = withDefaults(defineProps<Omit<PaneProps, "labels">>(), {
  min: undefined,
  max: undefined,
  collapsible: true,
  width: undefined,
  handle: undefined,
  storageKey: undefined,
});
const { t } = useI18n();
const labels = computed(() => ({
  back: t("common.back"),
  expand: (title: string) => t("pane.expand", { title }),
  collapse: (title: string) => t("pane.collapse", { title }),
  resize: (title: string) => t("pane.resize", { title }),
}));
</script>

<template>
  <Pane v-bind="props" :labels="labels" class="group/pane">
    <template v-for="(_, name) in $slots" :key="name" #[name]="slot">
      <slot :name="name as any" v-bind="slot as any" />
    </template>
  </Pane>
</template>
