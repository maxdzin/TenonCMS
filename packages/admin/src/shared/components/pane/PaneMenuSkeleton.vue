<script setup lang="ts">
import { PaneMenuSkeleton, Skeleton } from "tenoncms/admin/ui/vue";

// Rows that stand in for the items of a pane menu while they load.
withDefaults(defineProps<{ rows?: number }>(), { rows: 3 });
</script>

<template>
  <PaneMenuSkeleton v-for="i in rows" :key="i">
    <Skeleton />
    <Skeleton />
  </PaneMenuSkeleton>
</template>
