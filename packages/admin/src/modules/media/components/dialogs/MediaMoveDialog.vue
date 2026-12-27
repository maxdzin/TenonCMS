<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { folderContains } from "../../../../../../core/src/media/library/selection";
import { Button, Label, Modal, NativeSelect } from "tenoncms/admin/ui/vue";

const props = defineProps<{
  folders: string[];
  selectedFolders: string[];
  count: number;
  busy: boolean;
  validDestination: boolean;
}>();
const open = defineModel<boolean>("open", { required: true });
const destination = defineModel<string>("destination", { required: true });
const emit = defineEmits<{ submit: [] }>();
const { t } = useI18n();

function submit() {
  if (!props.busy && props.validDestination) emit("submit");
}
</script>

<template>
  <Modal
    v-model:open="open"
    :title="t('media.moveSelectedTitle', { count })"
    :description="t('media.moveSelectedText')"
    :close-label="t('common.close')"
  >
    <form id="media-move" class="space-y-2" @submit.prevent="submit">
      <Label for="media-destination">{{ t("media.destinationFolder") }}</Label>
      <NativeSelect id="media-destination" v-model="destination" class="w-full" :disabled="busy">
        <option value="">{{ t("media.root") }}</option>
        <option
          v-for="path in folders"
          :key="path"
          :value="path"
          :disabled="selectedFolders.some((folder) => folderContains(folder, path))"
        >
          {{ path }}
        </option>
      </NativeSelect>
    </form>
    <template #footer>
      <Button type="button" variant="outline" :disabled="busy" @click="open = false">{{
        t("common.cancel")
      }}</Button>
      <Button type="submit" form="media-move" :disabled="busy || !validDestination">{{
        t("media.move")
      }}</Button>
    </template>
  </Modal>
</template>
