<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { client } from "@/shared/api";
import { confirm } from "@/shared/confirm";
import { structureChanges } from "@/modules/documents/sync-structure";
import { Button } from "tenoncms/admin/ui/vue";

// On Content structure: makes every document of collection `name` follow its saved setting, after a dry run that the
// dialog shows. Globals have one document, so their switch is enough.
const props = defineProps<{ name: string; label: string; disabled?: boolean }>();
const emit = defineEmits<{ applied: [] }>();
const i18n = useI18n();
const { t } = i18n;

const busy = ref(false);
const error = ref("");

async function ask() {
  error.value = "";
  try {
    const { documents, locales } = await client.applySyncStructure(props.name, { dryRun: true });
    const confirmed = await confirm({
      title: t("structure.applyConfirm", { name: props.label }),
      description: [
        t("structure.applyCount", documents),
        ...structureChanges(locales, undefined, i18n),
      ].join(" "),
      confirmLabel: t("structure.applyAction"),
    });
    if (confirmed) await apply();
  } catch (e) {
    error.value = (e as Error).message;
  }
}

async function apply() {
  busy.value = true;
  try {
    await client.applySyncStructure(props.name);
    emit("applied");
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button
      type="button"
      variant="outline"
      size="sm"
      :disabled="busy || disabled"
      :data-testid="`structure-apply-${name}`"
      @click="ask"
    >
      {{ t("structure.apply") }}
    </Button>
    <p v-if="error" class="text-destructive text-sm" role="alert">{{ error }}</p>
  </div>
</template>
