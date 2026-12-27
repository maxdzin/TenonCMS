<script setup lang="ts">
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { toast } from "@/shared/toast";
import { schema } from "@/shared/api";
import { sessionKey } from "@/shared/options";
import { adminLocaleNames, useAdminLocale } from "@/shared/i18n";
import { useTimeZone } from "@/shared/composables/useTimeZone";
import TimezoneSelect from "@/shared/components/TimezoneSelect.vue";
import {
  Button,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
  Modal,
  NativeSelect,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "tenoncms/admin/ui/vue";
import { updateUser } from "../account";
import { useAuthStatus } from "../composables/useAuthStatus";
import { passkeysSupported } from "../passkey";
import AgentTokenList from "./AgentTokenList.vue";
import ConnectedAgentList from "./ConnectedAgentList.vue";
import PasskeyList from "./PasskeyList.vue";
import PasswordForm from "./PasswordForm.vue";

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<{
  /** Opened by a recovery link: starts on Security, with a hint to add a way to sign in. */
  recovery?: boolean;
}>();
const { user } = inject(sessionKey)!;
const { t } = useI18n();
const { locale, locales } = useAdminLocale();
const { preferred } = useTimeZone();
const status = useAuthStatus();
const passkeys = computed(() => !!status.value?.passkeys && passkeysSupported());
const password = computed(() => !!status.value?.password);
const security = computed(() => password.value || passkeys.value);
// Agent tokens exist only while the MCP endpoint is on.
const agents = computed(() => !!schema.value.mcp);
const recoveryHint = computed(() => {
  if (!props.recovery) return undefined;
  if (passkeys.value && password.value) return t("account.recovery.passkeyOrPassword");
  if (passkeys.value) return t("account.recovery.passkey");
  if (password.value) return t("account.recovery.password");
  return undefined;
});
const form = ref({ name: "", language: locale.value, timezone: null as string | null });
const error = ref("");
const busy = ref(false);

// Immediate, because a recovery link mounts the dialog already open.
watch(
  open,
  (o) => {
    if (!o || !user.value) return;
    form.value = { name: user.value.name, language: locale.value, timezone: preferred.value };
    error.value = "";
  },
  { immediate: true },
);

async function save() {
  if (busy.value || !user.value) return;
  busy.value = true;
  error.value = "";
  try {
    await updateUser(form.value);
    // The user first, so the language watcher of `useSession()` finds nothing left to save.
    Object.assign(user.value, form.value);
    locale.value = form.value.language;
    preferred.value = form.value.timezone;
    toast.success(t("account.saved"));
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <Modal
    v-model:open="open"
    class="sm:max-w-lg"
    data-testid="account-settings"
    :title="t('account.settings')"
    :description="user?.email"
    :close-label="t('common.close')"
  >
    <Tabs
      v-if="status"
      :default-value="recoveryHint ? 'security' : 'profile'"
      class="gap-4"
      data-testid="account-tabs"
    >
      <TabsList v-if="security || agents" class="w-full">
        <TabsTab value="profile" class="flex-1">{{ t("account.profile") }}</TabsTab>
        <TabsTab
          v-if="security"
          value="security"
          class="flex-1"
          data-testid="account-security-tab"
          >{{ t("account.security") }}</TabsTab
        >
        <TabsTab v-if="agents" value="agents" class="flex-1" data-testid="account-agents-tab">{{
          t("account.agents.tab")
        }}</TabsTab>
      </TabsList>
      <TabsPanel value="profile">
        <form :aria-busy="busy" @submit.prevent="save">
          <FieldGroup class="gap-6">
            <Field>
              <FieldLabel for="account-name">{{ t("auth.name") }}</FieldLabel>
              <Input id="account-name" v-model="form.name" autocomplete="name" required />
            </Field>
            <Field>
              <FieldLabel for="account-language">{{ t("account.language") }}</FieldLabel>
              <NativeSelect id="account-language" v-model="form.language" class="w-full">
                <option v-for="code in locales" :key="code" :value="code">
                  {{ adminLocaleNames[code] }}
                </option>
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel for="account-timezone">{{ t("account.timezone") }}</FieldLabel>
              <TimezoneSelect id="account-timezone" v-model="form.timezone" />
              <FieldDescription>{{ t("account.timezoneHint") }}</FieldDescription>
            </Field>
            <p v-if="error" role="alert" class="text-destructive text-sm">{{ error }}</p>
            <Button type="submit" class="justify-self-start" size="lg" :disabled="busy">
              {{ t("account.save") }}
            </Button>
          </FieldGroup>
        </form>
      </TabsPanel>
      <TabsPanel value="security">
        <FieldGroup class="gap-6">
          <p v-if="recoveryHint" role="status" class="bg-muted rounded-lg px-3 py-2 text-sm">
            {{ recoveryHint }}
          </p>
          <FieldSet v-if="password">
            <FieldLegend>{{ t("auth.password") }}</FieldLegend>
            <PasswordForm />
          </FieldSet>
          <template v-if="passkeys">
            <FieldSeparator v-if="password" />
            <FieldSet>
              <FieldLegend>{{ t("auth.passkeys") }}</FieldLegend>
              <FieldDescription>{{ t("auth.passkeysDescription") }}</FieldDescription>
              <PasskeyList />
            </FieldSet>
          </template>
        </FieldGroup>
      </TabsPanel>
      <TabsPanel v-if="agents" value="agents">
        <FieldGroup>
          <FieldSet>
            <FieldLegend>{{ t("account.connectedAgents.title") }}</FieldLegend>
            <FieldDescription>{{ t("account.connectedAgents.description") }}</FieldDescription>
            <ConnectedAgentList />
          </FieldSet>
          <FieldSet>
            <FieldLegend>{{ t("account.agents.title") }}</FieldLegend>
            <FieldDescription>{{ t("account.agents.description") }}</FieldDescription>
            <AgentTokenList />
          </FieldSet>
        </FieldGroup>
      </TabsPanel>
    </Tabs>
  </Modal>
</template>
