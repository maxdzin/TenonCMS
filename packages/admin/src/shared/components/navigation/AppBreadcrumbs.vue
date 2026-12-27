<script setup lang="ts">
import { computed } from "vue";
import { type Crumb, useBreadcrumbs } from "@/shared/composables/useBreadcrumbs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "tenoncms/admin/ui/vue";

const props = defineProps<{ crumbs?: Crumb[] }>();
const own = useBreadcrumbs();
const crumbs = computed(() => props.crumbs ?? own.value);
</script>

<template>
  <Breadcrumb data-testid="breadcrumbs">
    <BreadcrumbList>
      <template v-for="(c, i) in crumbs" :key="c.to">
        <BreadcrumbSeparator v-if="i" class="hidden md:block" />
        <BreadcrumbItem :class="{ 'hidden md:block': i < crumbs.length - 1 }">
          <BreadcrumbPage v-if="i === crumbs.length - 1">{{ c.label }}</BreadcrumbPage>
          <RouterLink class="tn-breadcrumb-link" :to="c.to">{{ c.label }}</RouterLink>
        </BreadcrumbItem>
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
