<script setup lang="ts">
import { useI18n } from "vue-i18n";
import Icon from "@/shared/components/Icon.vue";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "tenoncms/admin/ui/vue";

defineProps<{ name: string; href: string; downloadLabel: string; disabled?: boolean }>();
const emit = defineEmits<{ rename: []; move: []; delete: [] }>();
const { t } = useI18n();
</script>

<template>
  <Menu>
    <MenuTrigger
      class="tn-button"
      data-size="icon-sm"
      data-variant="ghost"
      :aria-label="t('media.itemActions', { name })"
      :disabled="disabled"
    >
      <Icon name="ellipsis" />
    </MenuTrigger>
    <MenuContent align="end">
      <MenuItem :aria-label="downloadLabel">
        <template #render="{ props: item }">
          <a v-bind="item" :href="href" download>
            <Icon name="download" />{{ t("media.download") }}
          </a>
        </template>
      </MenuItem>
      <MenuItem @select="emit('rename')"> <Icon name="pencil" />{{ t("media.rename") }} </MenuItem>
      <MenuItem @select="emit('move')">
        <Icon name="folder-input" />{{ t("media.move") }}
      </MenuItem>
      <MenuSeparator />
      <MenuItem destructive @select="emit('delete')">
        <Icon name="trash" />{{ t("common.delete") }}
      </MenuItem>
    </MenuContent>
  </Menu>
</template>
