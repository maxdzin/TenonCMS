<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  type SheetLook,
} from "tenoncms/admin/ui/vue";

// A sheet over the page with a close button. It needs a `SheetTitle` inside. A class goes to its content.
defineOptions({ inheritAttrs: false });
defineProps<{ side?: SheetLook["side"] }>();
const open = defineModel<boolean>("open", { required: true });
const { t } = useI18n();
</script>

<template>
  <Sheet v-model:open="open">
    <slot name="trigger" />
    <SheetBackdrop />
    <SheetContent :side="side" v-bind="$attrs">
      <slot />
      <!-- Last, so that opening focuses the content first. -->
      <SheetClose
        class="tn-button tn-sheet-x"
        data-variant="ghost"
        data-size="icon-sm"
        :aria-label="t('common.close')"
      />
    </SheetContent>
  </Sheet>
</template>
