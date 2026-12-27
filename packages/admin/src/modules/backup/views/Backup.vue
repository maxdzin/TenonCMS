<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { confirm } from "@/shared/confirm";
import { toast } from "@/shared/toast";
import { type ImportMode, readArchiveManifest } from "../../../../../core/src/transfer/format";
import { client, CmsError, schema } from "@/shared/api";
import { text } from "@/shared/i18n";
import { useLocale } from "@/shared";
import { allColumns } from "@/modules/documents/table/columns";
import { useCsvExport } from "@/modules/documents/table/composables/useCsvExport";
import { useCsvSeparator } from "@/shared/composables/useCsvSeparator";
import Icon from "@/shared/components/Icon.vue";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  NativeSelect,
  Switch,
  SwitchThumb,
} from "tenoncms/admin/ui/vue";

const { t } = useI18n();
useHead({ title: () => t("nav.backup") });

const hasMedia = computed(() => !!schema.value.collections?.media);
const withMedia = ref(true);
const exporting = ref(false);

async function download() {
  exporting.value = true;
  try {
    window.location.assign(await client.exportLink({ media: hasMedia.value && withMedia.value }));
  } catch (e) {
    toast.error((e as Error).message);
  } finally {
    exporting.value = false;
  }
}

// The media library has its own views and is part of the ZIP.
const collections = computed(() =>
  Object.entries(schema.value.collections ?? {}).filter(([name]) => name !== "media"),
);
const csvChoice = ref("");
const csvName = computed({
  get: () => csvChoice.value || collections.value[0]?.[0] || "",
  set: (name) => (csvChoice.value = name),
});
const separator = useCsvSeparator();
const { exportCsv, status: csvStatus } = useCsvExport();
const { locale } = useLocale();

async function downloadCsv() {
  const collection = schema.value.collections?.[csvName.value];
  if (!collection) return;

  try {
    await exportCsv({
      name: csvName.value,
      collection,
      columns: allColumns(collection),
      locale: collection.localized ? locale.value : undefined,
      separator: separator.value,
    });
  } catch (e) {
    toast.error((e as Error).message);
  }
}

const modes: ImportMode[] = ["replace", "merge", "missing"];
const mode = ref<ImportMode>("replace");
const file = ref<File>();
const fileInput = ref<HTMLInputElement>();
const busy = ref(false);
const progress = ref<number>();

function pick(event: Event) {
  file.value = (event.target as HTMLInputElement).files?.[0];
}

// A file without a readable manifest goes on to the import, which says what is wrong with it.
async function review() {
  if (!file.value) return;
  // The collections and globals of the file that the schema here does not have. The import leaves their content out.
  let unknown: string[];
  try {
    const manifest = await readArchiveManifest(file.value);
    const check =
      manifest && (await client.checkImport(manifest, { mode: mode.value, skipUnknown: true }));
    unknown = check?.unknown ?? [];
  } catch (e) {
    toast.error((e as Error).message);
    return;
  }

  const text = t(`backup.confirm.${mode.value}`);
  const confirmed = await confirm({
    title: t("backup.confirmTitle"),
    description: unknown.length
      ? `${t("backup.skipped", { names: unknown.join(", ") })} ${text}`
      : text,
    confirmLabel: t("backup.restoreAction"),
    destructive: mode.value === "replace",
  });
  if (confirmed) await restore(file.value, unknown.length > 0);
}

async function restore(archive: File, skipUnknown: boolean) {
  busy.value = true;
  try {
    const counts = await client.import(archive, {
      mode: mode.value,
      skipUnknown,
      onProgress: ({ loaded, total }) => (progress.value = Math.round((loaded / total) * 100)),
    });
    toast.success(t("backup.restored", { documents: counts.cms_documents, media: counts.media }));
  } catch (e) {
    toast.error(
      e instanceof CmsError && e.status === 413 ? t("backup.tooLarge") : (e as Error).message,
    );
  } finally {
    busy.value = false;
    progress.value = undefined;
  }
}

const restoreLabel = computed(() => {
  if (!busy.value) return t("backup.restoreAction");
  if (progress.value === undefined || progress.value === 100) return t("backup.importing");
  return t("backup.uploading", { percent: progress.value });
});
</script>

<template>
  <div class="mx-auto flex max-w-3xl flex-col gap-4 p-4">
    <Card>
      <CardHeader>
        <CardTitle>{{ t("backup.download") }}</CardTitle>
        <CardDescription>{{ t("backup.downloadText") }}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup class="gap-6">
          <label v-if="hasMedia" class="flex items-center gap-2 text-sm">
            <Switch v-model:checked="withMedia">
              <SwitchThumb />
            </Switch>
            {{ t("backup.includeMedia") }}
          </label>
          <Button class="justify-self-start" :disabled="exporting" @click="download">
            <Icon v-if="exporting" name="loader-circle" class="animate-spin" />
            {{ t(exporting ? "backup.preparing" : "backup.downloadAction") }}
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>

    <Card v-if="collections.length">
      <CardHeader>
        <CardTitle>{{ t("backup.csv.title") }}</CardTitle>
        <CardDescription>{{ t("backup.csv.text") }}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup class="gap-6">
          <Field>
            <FieldLabel for="backup-csv-collection">{{ t("backup.csv.collection") }}</FieldLabel>
            <NativeSelect
              id="backup-csv-collection"
              v-model="csvName"
              class="w-full"
              data-testid="csv-collection"
            >
              <option v-for="[name, c] in collections" :key="name" :value="name">
                {{ text(c.label) ?? name }}
              </option>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel for="backup-csv-separator">{{ t("table.separator") }}</FieldLabel>
            <Input
              id="backup-csv-separator"
              v-model="separator"
              maxlength="1"
              placeholder=","
              autocomplete="off"
              class="font-mono"
              data-testid="csv-separator"
              @focus="($event.target as HTMLInputElement).select()"
            />
            <FieldDescription>{{ t("table.separatorHint") }}</FieldDescription>
          </Field>
          <Button
            class="justify-self-start tabular-nums"
            :disabled="!!csvStatus"
            data-testid="csv-download"
            @click="downloadCsv"
          >
            <Icon v-if="csvStatus" name="loader-circle" class="animate-spin" />
            {{ csvStatus ?? t("backup.csv.action") }}
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>{{ t("backup.restore") }}</CardTitle>
        <CardDescription>{{ t("backup.restoreText") }}</CardDescription>
      </CardHeader>
      <CardContent>
        <form :aria-busy="busy" @submit.prevent="review">
          <FieldGroup class="gap-6">
            <fieldset :disabled="busy" class="contents">
              <Field>
                <FieldLabel>{{ t("backup.file") }}</FieldLabel>
                <div class="flex items-center gap-3">
                  <Button type="button" variant="outline" @click="fileInput?.click()">
                    {{ t("backup.choose") }}
                  </Button>
                  <span class="text-muted-foreground truncate text-sm">
                    {{ file?.name ?? t("backup.noFile") }}
                  </span>
                </div>
                <input
                  ref="fileInput"
                  type="file"
                  class="hidden"
                  accept=".zip,application/zip"
                  @change="pick"
                />
              </Field>
              <Field>
                <FieldLabel for="backup-mode">{{ t("backup.mode") }}</FieldLabel>
                <NativeSelect id="backup-mode" v-model="mode" class="w-full">
                  <option v-for="m in modes" :key="m" :value="m">
                    {{ t(`backup.modes.${m}`) }}
                  </option>
                </NativeSelect>
                <FieldDescription>{{ t(`backup.modeHints.${mode}`) }}</FieldDescription>
              </Field>
            </fieldset>
            <Button
              type="submit"
              class="justify-self-start"
              :variant="mode === 'replace' ? 'destructive' : 'default'"
              :disabled="busy || !file"
            >
              <Icon v-if="busy" name="loader-circle" class="animate-spin" />
              {{ restoreLabel }}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>

    <p class="text-muted-foreground text-sm">{{ t("backup.notIncluded") }}</p>
  </div>
</template>
