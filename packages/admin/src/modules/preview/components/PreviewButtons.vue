<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { toast } from "@/shared/toast";
import { Icon, useLocale } from "@/shared";
import { Button } from "tenoncms/admin/ui/vue";
import WithTooltip from "@/shared/components/WithTooltip.vue";
import { safeUrl } from "../composables/usePreviewChannel";

// `editor`: the document's route in the visual editor.
// `url`: resolves the page's URL. It runs after pending edits are saved.
const props = defineProps<{ editor: string; url: () => Promise<string | null> }>();
const { t } = useI18n();
const { flush } = useLocale();
const opening = ref(false);

// The tab MUST open before the first await, or a popup blocker stops it.
async function openPreview() {
  const tab = window.open("", "_blank");
  if (!tab) return;
  tab.opener = null;
  opening.value = true;

  try {
    await flush();
    const url = safeUrl(await props.url());
    if (!url) throw new Error(t("preview.none"));
    tab.location.href = url;
  } catch (e) {
    tab.close();
    toast.error((e as Error).message);
  } finally {
    opening.value = false;
  }
}
</script>

<template>
  <!-- The visual editor needs room for the page next to the form. -->
  <WithTooltip :label="t('nav.visualEditor')" v-slot="{ props: tip }">
    <RouterLink
      v-bind="tip"
      data-variant="ghost"
      data-size="icon-sm"
      class="tn-button max-sm:hidden"
      :aria-label="t('nav.visualEditor')"
      :to="editor"
    >
      <Icon name="eye" />
    </RouterLink>
  </WithTooltip>
  <WithTooltip :label="t('common.preview')" v-slot="{ props: tip }">
    <Button
      v-bind="tip"
      variant="ghost"
      size="icon-sm"
      :aria-label="t('common.preview')"
      :disabled="opening"
      @click="openPreview"
    >
      <Icon name="external-link" />
    </Button>
  </WithTooltip>
</template>
