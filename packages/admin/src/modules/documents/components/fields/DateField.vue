<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { FieldProps } from "./types";
import { text } from "@/shared/i18n";
import { useTimeZone } from "@/shared/composables/useTimeZone";
import { instantAt, wallTime } from "@/shared/timezones";
import FieldFrame from "./FieldFrame.vue";
import Icon from "@/shared/components/Icon.vue";
import {
  Button,
  Calendar,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  isISODate,
} from "tenoncms/admin/ui/vue";

const props = defineProps<FieldProps<"date" | "datetime">>();
const model = defineModel<string | null>();
const { t, locale } = useI18n();
const dateLocale = computed(
  () =>
    navigator.languages.find((language) => language.split("-")[0] === locale.value) ?? locale.value,
);
const { timeZone } = useTimeZone();
const open = ref(false);
const datetime = computed(() => props.field.type === "datetime");
// The value as a clock in the time zone shows it: `2026-12-01`, for a time with `T12:00:00`.
const wall = computed(() => {
  if (!model.value) return undefined;
  if (datetime.value) return wallTime(model.value, timeZone.value);
  return isISODate(model.value) ? model.value : undefined;
});
const day = computed(() => wall.value?.slice(0, 10));
const time = computed(() => wall.value?.slice(11) || "12:00:00");
const label = computed(() => {
  if (!wall.value) return model.value;
  // The clock shows `wall` already, so it is printed as it is.
  return new Intl.DateTimeFormat(dateLocale.value, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(datetime.value && { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    timeZone: "UTC",
  }).format(new Date(`${day.value}T${time.value}Z`));
});

function selectDate(date: string) {
  if (datetime.value) {
    model.value = instantAt(`${date}T${time.value}`, timeZone.value);
    return;
  }
  model.value = date;
  open.value = false;
}

function setTime(value: string | number) {
  const input = String(value);
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(input)) return;
  const date = day.value ?? wallTime(Date.now(), timeZone.value)!.slice(0, 10);
  const seconds = input.length === 5 ? ":00" : "";
  model.value = instantAt(`${date}T${input}${seconds}`, timeZone.value);
}

function clear() {
  model.value = null;
  open.value = false;
}
</script>

<template>
  <FieldFrame v-bind="props" v-slot="{ id, attrs, required, invalid }">
    <Popover v-model:open="open">
      <PopoverTrigger
        :id="id"
        class="dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-lg border bg-transparent px-2.5 py-1 text-left text-base transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-3 md:text-sm"
        :disabled="attrs.disabled"
        :aria-required="required"
        :aria-invalid="invalid"
      >
        <span class="min-w-0 truncate" :class="!model && 'text-muted-foreground'">
          {{
            label ||
            attrs.placeholder ||
            t(datetime ? "documents.selectDateTime" : "documents.selectDate")
          }}
        </span>
        <div class="inline-flex items-center gap-2">
          <Button
            v-if="model"
            variant="ghost"
            size="icon-sm"
            type="button"
            data-clear-date
            :disabled="attrs.disabled"
            @click.stop="clear"
          >
            <Icon name="x" class="text-muted-foreground" />
          </Button>
          <Icon name="calendar" class="text-muted-foreground" aria-hidden="true" />
        </div>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        class="w-auto gap-0 overflow-hidden p-0"
        :aria-label="text(field.label) ?? name"
      >
        <Calendar
          :value="day ?? null"
          :locale="dateLocale"
          :time-zone="timeZone"
          :disabled="attrs.disabled"
          @value-change="(date) => selectDate(date as string)"
        />
        <div v-if="datetime" class="flex items-center gap-3 border-t p-3">
          <Label :for="`${id}-time`" class="shrink-0 text-xs">{{ t("documents.enterTime") }}</Label>
          <div class="relative grow">
            <Input
              :id="`${id}-time`"
              :model-value="time"
              type="time"
              step="1"
              :disabled="attrs.disabled"
              class="appearance-none ps-9 [&::-webkit-calendar-picker-indicator]:hidden"
              @update:model-value="setTime"
              @keydown.enter.prevent="open = false"
            />
            <Icon
              name="clock"
              aria-hidden="true"
              class="text-muted-foreground pointer-events-none absolute start-3 top-1/2 -translate-y-1/2"
            />
          </div>
        </div>
        <div v-if="model" class="border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            class="w-full"
            data-clear-date
            :disabled="attrs.disabled"
            @click="clear"
            >{{ t("common.clear") }}</Button
          >
        </div>
      </PopoverContent>
    </Popover>
    <input
      class="sr-only"
      tabindex="-1"
      :value="model ?? ''"
      :required="required"
      :disabled="attrs.disabled"
      :aria-label="text(field.label) ?? name"
      @invalid.prevent="open = true"
    />
  </FieldFrame>
</template>
