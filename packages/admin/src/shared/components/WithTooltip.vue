<script setup lang="ts">
import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "tenoncms/admin/ui/vue";

// Shows `label` next to the one element in the slot, which MUST bind the `props` it gets. Any element works, also the
// trigger of a menu or popover.
withDefaults(defineProps<{ label: string; side?: "top" | "bottom" }>(), { side: "bottom" });
</script>

<template>
  <Tooltip :delay="300">
    <TooltipTrigger>
      <template #render="{ props }"><slot :props="props" /></template>
    </TooltipTrigger>
    <TooltipContent :side="side"><TooltipArrow />{{ label }}</TooltipContent>
  </Tooltip>
</template>
