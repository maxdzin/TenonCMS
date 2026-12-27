<script setup lang="ts">
import type { Field } from "@/shared/api";
import { text } from "@/shared/i18n";
import SharedMarker from "./SharedMarker.vue";

// What a field's label shows: its label or name, a star when it is required and the marker of a shared field.
defineProps<{ field: Field; name: string; required?: boolean; shared?: boolean }>();
</script>

<template>
  <span v-if="text(field.label)">{{ text(field.label) }}</span>
  <span v-else class="capitalize">{{ name }}</span>
  <span v-if="required" class="text-destructive" aria-hidden="true">*</span>
  <SharedMarker v-if="shared" />
</template>
