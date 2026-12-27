<script setup lang="ts">
import { computed } from "vue";
import { schema } from "@/shared/api";
import { text } from "@/shared/i18n";
import { FieldDescription, NativeSelect } from "tenoncms/admin/ui/vue";

defineOptions({ inheritAttrs: false });
const role = defineModel<string>({ required: true });
const roles = computed(() => schema.value.roles ?? []);
const description = computed(() => roles.value.find((r) => r.name === role.value)?.description);
</script>

<template>
  <NativeSelect v-model="role" v-bind="$attrs" class="w-full">
    <option v-for="r in roles" :key="r.name" :value="r.name">
      {{ text(r.label) }}
    </option>
  </NativeSelect>
  <FieldDescription v-if="description">{{ text(description) }}</FieldDescription>
</template>
