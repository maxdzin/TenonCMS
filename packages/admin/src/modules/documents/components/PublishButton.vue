<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { confirm } from "@/shared/confirm";
import Icon from "@/shared/components/Icon.vue";
import { useLocale } from "@/shared/composables/useLocale";
import { useTimeZone } from "@/shared/composables/useTimeZone";
import { localeLabel } from "@/shared/locale";
import { formatDateTime } from "@/shared/utils";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "tenoncms/admin/ui/vue";

// `disabled`: Publish has nothing to do. `busy`: a request runs, so the menu waits too.
// `canSchedule`, `canUnpublish`: the entries of the chevron menu. Without either, there is no chevron.
// `localized`: the unpublish names the active language.
// `scheduledAt`: when the scheduled publish of the active language runs. The button then opens the schedule instead.
const props = defineProps<{
  disabled?: boolean;
  busy?: boolean;
  canSchedule?: boolean;
  canUnpublish?: boolean;
  localized?: boolean;
  scheduledAt?: string;
}>();
const emit = defineEmits<{ publish: []; schedule: []; unpublish: [] }>();
const { t, locale: uiLocale } = useI18n();
const { locale } = useLocale();
const { timeZone } = useTimeZone();

async function unpublish() {
  const confirmed = await confirm({
    title: t("documents.unpublishTitle"),
    description:
      props.localized && locale.value
        ? t("documents.unpublishLocaleText", { language: localeLabel(locale.value) })
        : t("documents.unpublishText"),
    confirmLabel: t("documents.unpublish"),
    destructive: true,
  });
  if (confirmed) emit("unpublish");
}

const tint = computed(
  () => props.scheduledAt && "bg-scheduled text-scheduled-foreground hover:bg-scheduled/85",
);
const scheduledTitle = computed(
  () =>
    props.scheduledAt &&
    t("documents.scheduledPublish", {
      when: formatDateTime(props.scheduledAt, uiLocale.value, timeZone.value),
    }),
);
</script>

<template>
  <ButtonGroup>
    <Button
      v-if="scheduledAt"
      type="button"
      size="sm"
      :class="tint"
      :title="scheduledTitle"
      :disabled="busy"
      @click="emit('schedule')"
    >
      <Icon name="calendar-clock" />
      {{ t("documents.publishScheduled") }}
    </Button>
    <Button v-else type="button" size="sm" :disabled="disabled" @click="emit('publish')">
      <Icon name="upload" />
      {{ t("documents.publish") }}
    </Button>
    <ButtonGroupSeparator
      v-if="canSchedule || canUnpublish"
      :class="scheduledAt ? 'bg-scheduled-foreground/30' : 'bg-primary-foreground/30'"
    />
    <Menu v-if="canSchedule || canUnpublish">
      <MenuTrigger
        class="tn-button"
        data-size="icon-sm"
        :class="tint"
        :disabled="busy"
        :aria-label="t('documents.publishOptions')"
      >
        <Icon name="chevron-down" />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem v-if="canSchedule" @select="emit('schedule')">
          <Icon name="clock" />
          {{ t("documents.schedule") }}
        </MenuItem>
        <MenuItem v-if="canUnpublish" destructive @select="unpublish">
          <Icon name="circle-off" />
          {{ t("documents.unpublish") }}
        </MenuItem>
      </MenuContent>
    </Menu>
  </ButtonGroup>
</template>
