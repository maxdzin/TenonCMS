<script setup lang="ts">
import { computed, inject, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { confirm } from "@/shared/confirm";
import { toast } from "@/shared/toast";
import { client } from "@/shared/api";
import UserPane from "@/modules/users/components/UserPane.vue";
import { Button, Card, CardContent } from "tenoncms/admin/ui/vue";
import KeyStatus from "../components/KeyStatus.vue";
import PermissionGrid from "../components/PermissionGrid.vue";
import { apiKeysKey, gridGroups, keyStatus } from "../api-keys";

const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const ctx = inject(apiKeysKey)!;

const key = computed(() => ctx.keys.value.find((k) => k.id === String(route.params.id)));
const label = computed(() => key.value?.name ?? `${key.value?.start}…`);
const groups = gridGroups();
const date = (iso: string | null, empty: string) =>
  iso ? new Date(iso).toLocaleDateString(locale.value) : empty;

const questions = {
  roll: "apiKeys.confirmRoll",
  revoke: "apiKeys.confirmRevoke",
  delete: "apiKeys.confirmDelete",
} as const;
async function ask(action: keyof typeof questions) {
  const { id } = key.value!;
  const confirmed = await confirm({
    title: t(`${questions[action]}.title`, { name: label.value }),
    description: t(`${questions[action]}.text`),
    confirmLabel: t(`apiKeys.${action}`),
    destructive: action !== "roll",
  });
  if (!confirmed) return;

  try {
    const rolled = await client.apiKeys[action](id);
    if (rolled) ctx.showKey(rolled);
  } catch (e) {
    return toast.error((e as Error).message);
  }
  await ctx.load().catch(() => {});
  if (action === "delete") await router.push("/api-keys");
}
</script>

<template>
  <UserPane v-if="key" :title="label" :kind="t('apiKeys.key')" back="/api-keys" wide>
    <Card>
      <CardContent>
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt class="text-muted-foreground">{{ t("apiKeys.status") }}</dt>
          <dd><KeyStatus :status="keyStatus(key)" /></dd>
          <dt class="text-muted-foreground">{{ t("apiKeys.creator") }}</dt>
          <dd>
            {{
              key.creator ? `${key.creator.name} · ${key.creator.email}` : t("apiKeys.noCreator")
            }}
          </dd>
          <dt class="text-muted-foreground">{{ t("apiKeys.start") }}</dt>
          <dd class="font-mono">{{ key.start }}…</dd>
          <dt class="text-muted-foreground">{{ t("apiKeys.created") }}</dt>
          <dd>{{ date(key.createdAt, "") }}</dd>
          <dt class="text-muted-foreground">{{ t("apiKeys.lastUsed") }}</dt>
          <dd>{{ date(key.lastUsedAt, t("apiKeys.neverUsed")) }}</dd>
          <dt class="text-muted-foreground">{{ t("apiKeys.expires") }}</dt>
          <dd>{{ date(key.expiresAt, t("apiKeys.never")) }}</dd>
        </dl>
      </CardContent>
    </Card>
    <PermissionGrid :model-value="key.permissions" :groups="groups" readonly />
    <div class="flex flex-wrap gap-2">
      <Button v-if="key.enabled" variant="outline" @click="ask('roll')">
        {{ t("apiKeys.roll") }}
      </Button>
      <Button v-if="key.enabled" variant="destructive" @click="ask('revoke')">
        {{ t("apiKeys.revoke") }}
      </Button>
      <Button variant="outline" @click="ask('delete')">{{ t("apiKeys.delete") }}</Button>
    </div>
  </UserPane>
  <p v-else-if="!ctx.loading.value" class="text-muted-foreground flex-1 p-6 text-sm">
    {{ t("apiKeys.notFound") }}
  </p>
</template>
