<script setup lang="ts">
import { useI18n } from "vue-i18n";
import Icon from "@/shared/components/Icon.vue";
import WithTooltip from "@/shared/components/WithTooltip.vue";

// `label`: the tooltip. Default: the field is the same in all languages.
defineProps<{ label?: string }>();
const { t } = useI18n();
</script>

<template>
  <WithTooltip v-slot="{ props: tip }" :label="label ?? t('documents.shared')" side="top">
    <span
      v-bind="tip"
      class="text-muted-foreground ml-1 inline-flex align-middle text-[0.625rem]"
      role="img"
    >
      <Icon name="languages" />
    </span>
  </WithTooltip>
</template>
