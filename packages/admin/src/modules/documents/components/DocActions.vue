<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { localeLabel } from "@/shared/locale";
import { confirm } from "@/shared/confirm";
import Icon from "@/shared/components/Icon.vue";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "tenoncms/admin/ui/vue";
import { type localeStatus, localeDialog } from "@/modules/documents/locale-status";
import { structureDialog, type StructureMenu } from "@/modules/documents/sync-structure";
import type {
  StructureCounts,
  SyncChoice,
} from "../../../../../core/src/content/writes/sync-structure";

// The "…" menu of a document or global. Every language action asks first and then emits.
// `history`: offers the version history. `duplicate`: offers a copy of the document. `languages`: the states from `localeStatus()`; without them the language
// group is hidden. `locale`: the active language.
// `structure`: offers the Structure submenu. `dryRun` gives the counts of a switch to one structure before it asks.
const props = defineProps<{
  history?: boolean;
  duplicate?: boolean;
  languages?: ReturnType<typeof localeStatus>;
  locale?: string;
  defaultLocale?: string;
  busy?: boolean;
  structure?: StructureMenu;
  dryRun?: (sync: SyncChoice) => Promise<StructureCounts>;
}>();
const emit = defineEmits<{
  history: [];
  duplicate: [];
  copy: [from: string, to: string];
  remove: [locale: string];
  discardAll: [];
  structure: [sync: SyncChoice];
}>();

const i18n = useI18n();
const { t } = i18n;

type Pending =
  | { kind: "copy"; from: string; to: string }
  | { kind: "remove"; locale: string }
  | { kind: "discard" }
  | { kind: "structure"; sync: SyncChoice; counts: StructureCounts };

const states = computed(() => props.languages?.states ?? []);
const others = computed(() => states.value.filter((s) => s.locale !== props.locale));
const exists = (l: string) => states.value.find((s) => s.locale === l)?.state !== "missing";

function question(p: Pending) {
  if (p.kind === "copy") return localeDialog({ ...p, exists: exists(p.to) }, i18n);
  if (p.kind === "remove") return localeDialog(p, i18n);
  if (p.kind === "structure") return structureDialog(p.counts, props.locale!, i18n);
  const { shared, locales } = props.languages!.discardAll;
  return localeDialog({ kind: "discard", shared, locales }, i18n);
}

async function ask(p: Pending) {
  if (!(await confirm(question(p)))) return;
  if (p.kind === "copy") emit("copy", p.from, p.to);
  else if (p.kind === "remove") emit("remove", p.locale);
  else if (p.kind === "structure") emit("structure", p.sync);
  else emit("discardAll");
}

const structureChoices = { same: true, separate: false, default: "default" } as const;
type StructureValue = keyof typeof structureChoices;
const structureValue = computed<StructureValue>(() =>
  props.structure?.followsDefault ? "default" : props.structure?.synced ? "same" : "separate",
);
// Turning one structure on changes what other languages show, so it asks with the counts first.
async function chooseStructure(sync: SyncChoice) {
  const next = sync === "default" ? props.structure!.defaultOn : sync;
  if (!next || props.structure!.synced || !props.dryRun) return emit("structure", sync);
  await ask({ kind: "structure", sync, counts: await props.dryRun(sync) });
}
</script>

<template>
  <Menu v-if="history || duplicate || languages">
    <MenuTrigger
      class="tn-button"
      data-variant="ghost"
      data-size="icon-sm"
      :aria-label="t('documents.actions')"
      :disabled="busy"
    >
      <Icon name="ellipsis" />
    </MenuTrigger>
    <MenuContent align="end" class="min-w-48">
      <MenuGroup v-if="history || duplicate">
        <MenuGroupLabel>{{ t("documents.document") }}</MenuGroupLabel>
        <MenuItem v-if="history" @select="emit('history')">
          <Icon name="rotate-ccw-clock" />{{ t("documents.history") }}
        </MenuItem>
        <MenuItem v-if="duplicate" @select="emit('duplicate')">
          <Icon name="copy" />{{ t("documents.duplicate") }}
        </MenuItem>
      </MenuGroup>
      <MenuSeparator v-if="(history || duplicate) && languages" />
      <MenuGroup v-if="languages">
        <MenuGroupLabel>{{ t("locales.group") }}</MenuGroupLabel>
        <MenuSub>
          <MenuSubTrigger>{{ t("locales.copyFrom") }}</MenuSubTrigger>
          <MenuSubContent>
            <MenuGroup>
              <MenuGroupLabel>{{ t("locales.from") }}</MenuGroupLabel>
              <MenuItem
                v-for="s in others"
                :key="s.locale"
                :disabled="s.state === 'missing'"
                @select="ask({ kind: 'copy', from: s.locale, to: locale! })"
              >
                {{ localeLabel(s.locale) }}
              </MenuItem>
            </MenuGroup>
          </MenuSubContent>
        </MenuSub>
        <MenuSub>
          <MenuSubTrigger>{{ t("locales.copyTo") }}</MenuSubTrigger>
          <MenuSubContent>
            <MenuGroup>
              <MenuGroupLabel>{{ t("locales.to") }}</MenuGroupLabel>
              <MenuItem
                v-for="s in others"
                :key="s.locale"
                @select="ask({ kind: 'copy', from: locale!, to: s.locale })"
              >
                {{ localeLabel(s.locale) }}
              </MenuItem>
            </MenuGroup>
          </MenuSubContent>
        </MenuSub>
        <MenuSub v-if="structure">
          <MenuSubTrigger>{{ t("structure.menu") }}</MenuSubTrigger>
          <MenuSubContent>
            <MenuRadioGroup
              :value="structureValue"
              @value-change="(value) => chooseStructure(structureChoices[value as StructureValue])"
            >
              <MenuRadioItem close-on-select value="same">
                {{ t("structure.same") }}
                <MenuItemIndicator />
              </MenuRadioItem>
              <MenuRadioItem close-on-select value="separate">
                {{ t("structure.separate") }}
                <MenuItemIndicator />
              </MenuRadioItem>
              <MenuRadioItem close-on-select value="default">
                {{
                  t("structure.default", {
                    state: t(structure.defaultOn ? "structure.on" : "structure.off"),
                  })
                }}
                <MenuItemIndicator />
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuSubContent>
        </MenuSub>
        <template v-if="locale !== defaultLocale && exists(locale!)">
          <MenuSeparator />
          <MenuItem destructive @select="ask({ kind: 'remove', locale: locale! })">
            {{ t("locales.removeTranslation") }}
          </MenuItem>
        </template>
        <template v-if="languages.discardAll.show">
          <MenuSeparator />
          <MenuItem destructive @select="ask({ kind: 'discard' })">
            {{ t("locales.discardAll") }}
          </MenuItem>
        </template>
      </MenuGroup>
    </MenuContent>
  </Menu>
</template>
