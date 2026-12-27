<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import Icon from "@/shared/components/Icon.vue";
import SearchSelect from "@/shared/components/SearchSelect.vue";
import {
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxTrigger,
} from "tenoncms/admin/ui/vue";
import { deviceTimeZone, timeZoneGroups, timeZoneLabel } from "@/shared/timezones";

defineOptions({ inheritAttrs: false });
/** An IANA time zone, or `null` for the device's. */
const model = defineModel<string | null>({ default: null });

const { t } = useI18n();
const open = ref(false);
// Built when opened: labeling every zone formats about 400 dates.
const groups = computed(() => (open.value ? timeZoneGroups() : []));
const device = timeZoneLabel(deviceTimeZone());
// The entry for "no zone of its own". No IANA name is `device`.
const DEVICE = "device";
const value = computed({
  get: () => model.value ?? DEVICE,
  set: (zone: string | null) => (model.value = zone === DEVICE ? null : zone),
});
const labelOf = (zone: string) => (zone === DEVICE ? device : timeZoneLabel(zone));
const region = computed(() =>
  !model.value ? t("timezone.device") : model.value.includes("/") ? model.value.split("/")[0] : "",
);
</script>

<template>
  <SearchSelect
    v-model="value"
    v-model:open="open"
    :item-to-label="labelOf"
    :placeholder="t('timezone.search')"
    :empty="t('timezone.empty')"
    content-class="w-72"
    :testids="{ content: 'timezone-list', search: 'timezone-search' }"
  >
    <template #trigger="{ trigger }">
      <ComboboxTrigger
        :ref="trigger"
        data-variant="outline"
        class="tn-button h-12 w-full justify-between px-2.5"
        data-testid="timezone-trigger"
        v-bind="$attrs"
      >
        <span class="flex min-w-0 flex-col items-start gap-0.5">
          <span class="text-muted-foreground text-xs font-normal">{{ region }}</span>
          <span class="truncate">{{ model ? timeZoneLabel(model) : device }}</span>
        </span>
        <Icon name="chevron-down" class="text-muted-foreground" />
      </ComboboxTrigger>
    </template>
    <ComboboxGroup
      v-for="group in [
        { region: t('timezone.device'), zones: [{ value: DEVICE, label: device }] },
        ...groups,
      ]"
      :key="group.region"
    >
      <ComboboxGroupLabel>{{ group.region }}</ComboboxGroupLabel>
      <ComboboxItem
        v-for="zone in group.zones"
        :key="zone.value"
        :value="zone.value"
        :label="`${group.region} ${zone.value} ${zone.label}`"
        data-testid="timezone-option"
      >
        {{ zone.label }}
        <ComboboxItemIndicator />
      </ComboboxItem>
    </ComboboxGroup>
  </SearchSelect>
</template>
