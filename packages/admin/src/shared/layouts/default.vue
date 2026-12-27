<script setup lang="ts">
import LinkedDeletionDialog from "@/shared/components/LinkedDeletionDialog.vue";
import ActionConfirmDialog from "@/shared/components/ActionConfirmDialog.vue";
import SideSheet from "@/shared/components/SideSheet.vue";
import ContentMenu from "@/shared/components/navigation/ContentMenu.vue";
import { computed, onScopeDispose, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import {
  Button,
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Separator,
  SheetTitle,
  SheetTrigger,
} from "tenoncms/admin/ui/vue";

import {
  useBrand,
  providePanes,
  NavUser,
  MenuPane,
  PageTitle,
  Themed,
  Icon,
  Pane,
  usePerspective,
  useBreadcrumbs,
  useAppBar,
  useLocale,
  useLocaleFromRoute,
  localeLabel,
  type Perspective,
} from "@/shared";
import { useAction } from "@/shared/composables/useAction";

const { t } = useI18n();
const route = useRoute();
const { name, headerLogo, icon } = useBrand();
const tools = useAppBar();
// The menu shows on small screens only, which have no room for the visual editor.
const menuTools = computed(() => tools.value.filter((t) => t.to !== "/presentation"));
const { run, isRunning } = useAction();
const { perspective, set, switching, error: perspectiveError } = usePerspective();
useLocaleFromRoute();
const { locales, defaultLocale, locale, select } = useLocale();
const perspectives = [
  { value: "drafts", label: "common.drafts" },
  { value: "published", label: "common.published" },
] as const;
const trail = useBreadcrumbs();
const pageTitle = computed(() => trail.value.at(-1)?.label ?? t("nav.page"));
const pageHeader = computed(() => {
  const value = route.meta.pageHeader;
  return (typeof value === "function" ? value() : value) ?? !route.meta.full;
});
const row = ref<HTMLElement>();
providePanes(row);
// The menu closes on every navigation, also a link to the page that is already open.
const menuOpen = ref(false);
onScopeDispose(useRouter().afterEach(() => (menuOpen.value = false)));
</script>

<template>
  <div class="bg-background flex h-svh flex-col overflow-hidden">
    <header
      class="border-border flex h-12 shrink-0 items-center justify-between gap-2 border-b px-3 sm:gap-5"
    >
      <div class="flex min-w-0 flex-1 items-center gap-2">
        <SideSheet v-model:open="menuOpen" side="left" class="gap-1 overflow-y-auto p-3">
          <template #trigger>
            <SheetTrigger
              class="tn-button sm:hidden"
              data-variant="ghost"
              data-size="icon-sm"
              :aria-label="t('nav.menu')"
            >
              <Icon name="menu" />
            </SheetTrigger>
          </template>
          <SheetTitle class="px-2 py-1.5">{{ name }}</SheetTitle>
          <template v-for="t in menuTools" :key="t.action ?? t.href ?? t.to">
            <a
              v-if="t.href"
              data-variant="ghost"
              class="tn-button justify-start gap-2"
              :href="t.href"
              target="_blank"
              rel="noopener noreferrer"
              @click="menuOpen = false"
            >
              <Icon :name="t.icon" />{{ t.label }}
            </a>
            <Button
              v-else-if="t.action"
              variant="ghost"
              class="justify-start gap-2"
              :disabled="isRunning(t.action)"
              @click="
                menuOpen = false;
                run(t.action, t.label, t.confirm);
              "
            >
              <Icon :name="t.icon" />{{ t.label }}
            </Button>
            <RouterLink
              v-else
              :data-variant="t.active ? 'secondary' : 'ghost'"
              class="tn-button justify-start gap-2"
              :to="t.to"
              ><Icon :name="t.icon" />{{ t.label }}</RouterLink
            >
          </template>
          <Separator class="my-2" />
          <ContentMenu class="p-0" />
          <Separator class="my-2" />
          <a
            data-variant="ghost"
            class="tn-button justify-start gap-2"
            href="/"
            rel="noopener noreferrer"
            ><Icon name="globe" />{{ t("nav.goToSite") }}</a
          >
        </SideSheet>
        <RouterLink to="/" class="flex min-w-0 items-center gap-2">
          <Themed
            v-if="headerLogo"
            :src="headerLogo"
            :alt="name"
            class="h-7 max-w-40 object-contain"
          />
          <template v-else>
            <Themed :src="icon" class="size-7 object-contain" />
            <span class="min-w-16 truncate text-sm font-medium">{{ name }}</span>
          </template>
        </RouterLink>
      </div>
      <nav class="flex flex-1 items-center gap-1 max-sm:hidden">
        <template v-for="t in tools" :key="t.action ?? t.href ?? t.to">
          <a
            v-if="t.href"
            data-size="sm"
            data-variant="ghost"
            class="tn-button gap-1.5"
            :href="t.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon :name="t.icon" />{{ t.label }}
          </a>
          <Button
            v-else-if="t.action"
            size="sm"
            variant="ghost"
            class="gap-1.5"
            :disabled="isRunning(t.action)"
            @click="run(t.action, t.label, t.confirm)"
          >
            <Icon
              :name="isRunning(t.action) ? 'loader-circle' : t.icon"
              :class="isRunning(t.action) && 'animate-spin'"
            />
            {{ t.label }}
          </Button>
          <RouterLink
            class="tn-button"
            v-else
            data-size="sm"
            :data-variant="t.active ? 'secondary' : 'ghost'"
            :to="t.to"
            >{{ t.label }}</RouterLink
          >
        </template>
      </nav>
      <div class="flex shrink grow-0 items-center gap-1.5">
        <a
          data-variant="ghost"
          data-size="sm"
          class="tn-button gap-1.5 text-xs max-sm:hidden"
          href="/"
          rel="noopener noreferrer"
          ><Icon name="globe" class="" /><span>{{ t("nav.goToSite") }}</span></a
        >
        <Menu v-if="locales.length">
          <MenuTrigger
            data-variant="ghost"
            data-size="sm"
            class="tn-button gap-1.5 text-xs sm:pr-1.5"
            :aria-label="t('nav.language')"
          >
            {{ locale?.toUpperCase() }}
            <Icon name="chevron-down" class="max-sm:hidden" />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuRadioGroup :value="locale" @value-change="(l) => select(l as string)">
              <MenuRadioItem close-on-select v-for="l in locales" :key="l" :value="l">
                {{ localeLabel(l) }}
                <MenuItemIndicator />
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger
            data-variant="ghost"
            data-size="sm"
            class="tn-button gap-1.5 text-xs sm:pr-1.5"
            :disabled="switching"
          >
            <span
              :data-perspective="perspective"
              class="size-2 rounded-full data-[perspective=drafts]:bg-amber-500 data-[perspective=published]:bg-emerald-500"
              aria-hidden="true"
            />
            <span class="max-sm:sr-only">{{
              t(perspective === "drafts" ? "common.drafts" : "common.published")
            }}</span>
            <Icon name="chevron-down" class="max-sm:hidden" />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuRadioGroup :value="perspective" @value-change="(p) => set(p as Perspective)">
              <MenuRadioItem
                close-on-select
                v-for="p in perspectives"
                :key="p.value"
                :value="p.value"
              >
                {{ t(p.label) }}
                <MenuItemIndicator />
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <Separator orientation="vertical" class="mr-1.5 h-6 self-center!" />
        <!-- TODO: search button -->
        <!-- <Button variant="ghost" size="icon-sm" :aria-label="t('nav.search')">
          <Icon name="search" />
        </Button> -->
        <NavUser />
      </div>
    </header>
    <p
      v-if="perspectiveError"
      class="text-destructive border-border border-b px-3 py-2 text-sm"
      role="alert"
    >
      {{ perspectiveError }}
    </p>
    <LinkedDeletionDialog />
    <ActionConfirmDialog />
    <div ref="row" class="flex min-h-0 flex-1 overflow-x-auto">
      <div v-if="route.meta.full" class="flex min-w-0 flex-1 flex-col">
        <header
          v-if="pageHeader"
          class="border-border flex h-12 shrink-0 items-center border-b px-4"
        >
          <PageTitle :value="pageHeader" />
        </header>
        <main class="min-h-0 flex-1 overflow-auto"><slot /></main>
      </div>
      <template v-else>
        <MenuPane v-if="route.meta.menu !== false" />
        <slot v-if="route.meta.panes" />
        <Pane
          v-else
          :title="typeof pageHeader === 'string' ? pageHeader : pageTitle"
          :hide-header="pageHeader === false"
          :min="448"
          grow
          :collapsible="false"
        >
          <template v-if="typeof pageHeader === 'object'" #header>
            <header class="border-border flex h-12 shrink-0 items-center border-b px-4">
              <PageTitle :value="pageHeader" />
            </header>
          </template>
          <main class="h-full"><slot /></main>
        </Pane>
      </template>
    </div>
  </div>
</template>
