<script setup lang="ts">
import { onBeforeUnmount } from "vue";
import { useI18n } from "vue-i18n";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "tenoncms/admin/ui/vue";
import type { ConfirmQuestion } from "../../../../core/src/admin/index.d.ts";
import { confirm } from "@/shared/confirm";

const { t } = useI18n();
const { controller } = confirm;
const Content = AlertDialogContent<ConfirmQuestion>;
onBeforeUnmount(() => controller.close());
</script>

<template>
  <AlertDialog :controller="controller">
    <AlertDialogBackdrop />
    <Content v-slot="{ state: { payload } }">
      <div class="tn-alert-dialog-header">
        <AlertDialogTitle>{{ payload?.title }}</AlertDialogTitle>
        <AlertDialogDescription v-if="payload?.description">{{
          payload.description
        }}</AlertDialogDescription>
      </div>
      <div class="tn-alert-dialog-footer">
        <AlertDialogClose class="tn-button" data-variant="outline" data-testid="confirm-no">{{
          payload?.cancelLabel ?? t("common.cancel")
        }}</AlertDialogClose>
        <AlertDialogClose
          value="confirm"
          class="tn-button"
          :data-variant="payload?.destructive ? 'destructive' : undefined"
          data-testid="confirm-yes"
          data-agent-confirm
          >{{ payload?.confirmLabel ?? t("common.continue") }}</AlertDialogClose
        >
      </div>
    </Content>
  </AlertDialog>
</template>
