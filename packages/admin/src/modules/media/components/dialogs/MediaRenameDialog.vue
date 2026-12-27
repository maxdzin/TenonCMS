<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { Button, Input, Label, Modal } from "tenoncms/admin/ui/vue";

const props = withDefaults(
  defineProps<{ name: string; label: string; error?: string; busy?: boolean }>(),
  { error: "", busy: false },
);
const open = defineModel<boolean>("open", { required: true });
const emit = defineEmits<{ submit: [name: string] }>();
const { t } = useI18n();
const id = useId();
const name = ref(props.name);
const canSubmit = computed(
  () => !props.busy && !!name.value.trim() && name.value.trim() !== props.name,
);

watch(
  open,
  (value) => {
    if (value) name.value = props.name;
  },
  { immediate: true },
);

function submit() {
  if (canSubmit.value) emit("submit", name.value.trim());
}
</script>

<template>
  <!-- A rename that runs keeps the dialog open, also for Escape and a press outside. -->
  <Modal
    v-model:open="open"
    :title="t('media.renameTitle', { name: props.name })"
    :close-label="t('common.close')"
    :close-button="!busy"
    :dismissible="!busy"
  >
    <form :id="id" class="space-y-2" @submit.prevent="submit">
      <Label :for="`${id}-name`">{{ label }}</Label>
      <Input
        :id="`${id}-name`"
        v-model="name"
        required
        :disabled="busy"
        :aria-invalid="!!error"
        :aria-describedby="error ? `${id}-error` : undefined"
        @focus="($event.target as HTMLInputElement).select()"
      />
      <p v-if="error" :id="`${id}-error`" class="text-destructive text-sm" role="alert">
        {{ error }}
      </p>
    </form>
    <template #footer>
      <Button variant="outline" :disabled="busy" @click="open = false">{{
        t("common.cancel")
      }}</Button>
      <Button type="submit" :form="id" :disabled="!canSubmit">{{ t("media.rename") }}</Button>
    </template>
  </Modal>
</template>
