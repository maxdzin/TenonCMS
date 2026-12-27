<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { Collection } from "../../../../../../core/src/schema";
import { can } from "@/shared/access";
import Icon from "@/shared/components/Icon.vue";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "tenoncms/admin/ui/vue";

// The actions of one row. Duplicate and delete show only when the user MAY do them.
defineProps<{ row: Record<string, any>; collection: Collection }>();
const emit = defineEmits<{ open: []; duplicate: []; remove: [] }>();
const { t } = useI18n();
</script>

<template>
  <Menu>
    <MenuTrigger
      class="tn-button"
      data-variant="ghost"
      data-size="icon-xs"
      :data-testid="`row-menu-${row.id}`"
      :aria-label="t('documents.actions')"
    >
      <Icon name="ellipsis" />
    </MenuTrigger>
    <MenuContent align="end">
      <MenuItem data-testid="row-open" @select="emit('open')">
        <Icon name="arrow-up-right" />{{ t("common.open") }}
      </MenuItem>
      <MenuItem
        v-if="can(collection, 'create')"
        data-testid="row-duplicate"
        @select="emit('duplicate')"
      >
        <Icon name="copy" />{{ t("documents.duplicate") }}
      </MenuItem>
      <template v-if="can(collection, 'delete', row)">
        <MenuSeparator />
        <MenuItem destructive data-testid="row-delete" @select="emit('remove')">
          <Icon name="trash" />{{ t("common.delete") }}
        </MenuItem>
      </template>
    </MenuContent>
  </Menu>
</template>
