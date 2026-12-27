<script setup lang="ts">
import { computed, useId } from "vue";
import { text } from "@/shared/i18n";
import type { FieldProps } from "./types";
import SharedMarker from "./SharedMarker.vue";
import {
  Checkbox,
  CheckboxIndicator,
  Field as FieldBox,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  Switch,
  SwitchThumb,
} from "tenoncms/admin/ui/vue";

const props = defineProps<FieldProps<"boolean">>();
const model = defineModel<any>();
const id = useId();
const message = computed(() => props.errors?.[props.path ?? props.name]);
const invalid = computed(() => (message.value ? true : undefined));
</script>

<template>
  <FieldBox orientation="horizontal" :invalid="invalid">
    <!-- A new document has no value yet, which would leave the state to the control. -->
    <Switch
      v-if="field.appearance === 'switch'"
      :id="id"
      :checked="!!model"
      :disabled="field.readOnly"
      :aria-invalid="invalid"
      @update:checked="model = $event"
    >
      <SwitchThumb />
    </Switch>
    <Checkbox
      v-else
      :id="id"
      :checked="!!model"
      :disabled="field.readOnly"
      :aria-invalid="invalid"
      @update:checked="model = $event"
      ><CheckboxIndicator
    /></Checkbox>
    <FieldContent>
      <FieldLabel :for="id"
        >{{ text(field.label) ?? name }}<SharedMarker v-if="shared"
      /></FieldLabel>
      <FieldDescription v-if="description">{{ text(description) }}</FieldDescription>
      <FieldError match v-if="message">{{ message }}</FieldError>
    </FieldContent>
  </FieldBox>
</template>
