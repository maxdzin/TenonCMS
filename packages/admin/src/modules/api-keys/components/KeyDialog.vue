<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import Icon from "@/shared/components/Icon.vue";
import { Button, Input, Modal } from "tenoncms/admin/ui/vue";

// The secret of a key or an agent token that was just created. It is never shown again.
defineProps<{
  name: string;
  secret: string;
  /** Default: the texts of an API key. */
  title?: string;
  text?: string;
}>();
const open = defineModel<boolean>("open", { required: true });

const { t } = useI18n();
const copied = ref(false);

async function copy(secret: string) {
  await navigator.clipboard.writeText(secret);
  copied.value = true;
  setTimeout(() => (copied.value = false), 2000);
}
</script>

<template>
  <Modal
    v-model:open="open"
    class="max-w-100"
    :title="title ?? t('apiKeys.secretTitle', { name })"
    :description="text ?? t('apiKeys.secretText')"
    :close-label="t('common.close')"
  >
    <div class="flex gap-2">
      <Input
        :model-value="secret"
        readonly
        class="font-mono"
        :aria-label="title ?? t('apiKeys.secretTitle', { name })"
        data-testid="key-secret"
        @focus="($event.target as HTMLInputElement).select()"
      />
      <Button variant="outline" @click="copy(secret)">
        <Icon :name="copied ? 'check' : 'copy'" />
        {{ t(copied ? "common.copied" : "common.copy") }}
      </Button>
    </div>
  </Modal>
</template>
