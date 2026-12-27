<script setup lang="ts">
import type { Component } from "vue";
import { useI18n } from "vue-i18n";
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "tenoncms/admin/ui/vue";
import { cards, toast, type Card } from "@/shared/toast";

const { t } = useI18n();
const card = (data: unknown) => data as Card & { component: Component };
</script>

<template>
  <ToastRegion :toaster="toast" side="top" align="center" :aria-label="t('common.notifications')">
    <Toast>
      <div class="tn-toast-body">
        <ToastTitle />
        <ToastDescription />
      </div>
      <ToastAction />
    </Toast>
  </ToastRegion>
  <ToastRegion :toaster="cards" side="bottom" align="end" :aria-label="t('common.progress')">
    <template #default="{ toast: { data } }">
      <Toast class="block rounded-xl text-sm shadow-lg">
        <component :is="card(data).component" v-bind="card(data).props" />
      </Toast>
    </template>
  </ToastRegion>
</template>
