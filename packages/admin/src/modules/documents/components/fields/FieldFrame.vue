<script setup lang="ts">
import { computed, useAttrs, useId } from "vue";
import type { FieldProps } from "./types";
import { text } from "@/shared/i18n";
import FieldName from "./FieldName.vue";
import { Field, FieldDescription, FieldError, FieldLabel } from "tenoncms/admin/ui/vue";

defineOptions({ inheritAttrs: false });
const props = defineProps<
  FieldProps & {
    /**
     * The field holds more than one control, like an image or a link. The kit's `Field` gives its name, description and
     * errors to every control inside, also in a dialog that opens from it, so such a field is a plain group.
     */
    group?: boolean;
    /** With `group`: no control has the slot's `id`, so the label points at none. */
    unlabeled?: boolean;
  }
>();
const inheritedAttrs = useAttrs();
const forwarded = () =>
  Object.fromEntries(
    Object.entries(inheritedAttrs).filter(
      ([key]) => key !== "modelValue" && key !== "modelModifiers",
    ),
  );
const id = useId();
const message = computed(() => props.errors?.[props.path ?? props.name]);
const invalid = computed(() => (message.value ? true : undefined));
const required = computed(() => props.field.required && !props.loose);
// Built-in checks and `readOnly` as HTML attributes. Vue drops `undefined` ones, and browsers ignore those an input does not support.
const attrs = computed(() => {
  const f = props.field as Record<string, any>;
  const inherited = props.placeholders?.[props.name];
  return {
    required: required.value,
    disabled: f.readOnly,
    placeholder:
      typeof inherited === "string" || typeof inherited === "number"
        ? String(inherited)
        : f.placeholder,
    minlength: f.minLength,
    maxlength: f.maxLength,
    pattern: f.pattern,
    min: f.min,
    max: f.max,
    step: f.step,
  };
});
</script>

<template>
  <div
    v-if="group"
    v-bind="forwarded()"
    role="group"
    class="tn-field"
    :data-invalid="invalid"
    :aria-labelledby="`${id}-label`"
    :aria-describedby="description ? `${id}-description` : undefined"
  >
    <component
      :is="unlabeled ? 'div' : 'label'"
      :id="`${id}-label`"
      :for="unlabeled ? undefined : id"
      :class="unlabeled ? 'tn-field-title' : 'tn-field-label'"
    >
      <FieldName v-bind="{ field, name, required, shared }" />
    </component>
    <p v-if="description" :id="`${id}-description`" class="tn-field-description -mt-1">
      {{ text(description) }}
    </p>
    <slot :id="id" :attrs="attrs" :required="required" :invalid="invalid" />
    <div v-if="message" role="alert" class="tn-field-error">{{ message }}</div>
  </div>
  <Field v-else v-bind="forwarded()" :invalid="invalid">
    <FieldLabel :for="id"><FieldName v-bind="{ field, name, required, shared }" /></FieldLabel>
    <FieldDescription v-if="description" class="-mt-1">{{ text(description) }}</FieldDescription>
    <slot :id="id" :attrs="attrs" :required="required" :invalid="invalid" />
    <FieldError match v-if="message">{{ message }}</FieldError>
  </Field>
</template>
