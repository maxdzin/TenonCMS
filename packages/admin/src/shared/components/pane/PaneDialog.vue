<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  usePaneElement,
} from "tenoncms/admin/ui/vue";

// A dialog that covers the pane around it only, so the preview next to the pane stays visible and usable. Without a
// pane it covers the page. A class goes to its content.
defineOptions({ inheritAttrs: false });
defineProps<{ title: string }>();
const open = defineModel<boolean>("open", { required: true });
const { t } = useI18n();
const pane = usePaneElement();
</script>

<template>
  <Dialog v-model:open="open" :modal="pane ? 'trap-focus' : true">
    <slot name="trigger" />
    <!-- Not `container`: it would put the dialog above the whole page. -->
    <Teleport :to="pane ?? 'body'">
      <DialogBackdrop :class="pane && 'absolute z-50'" />
      <DialogContent :inline="!!pane" :class="pane && 'absolute z-50'" v-bind="$attrs">
        <div class="tn-dialog-header">
          <DialogTitle>{{ title }}</DialogTitle>
        </div>
        <slot />
        <!-- Last, so that opening focuses the content first. -->
        <DialogClose
          class="tn-button tn-dialog-x"
          data-variant="ghost"
          data-size="icon-sm"
          :aria-label="t('common.close')"
        />
      </DialogContent>
    </Teleport>
  </Dialog>
</template>
