import { reactive } from "vue";
import { confirm } from "@/shared/confirm";
import { toast } from "@/shared/toast";
import type { Text } from "../../../../core/src/admin/index.d.ts";
import { client } from "@/shared/api";
import { i18n, text } from "@/shared/i18n";

const { t } = i18n.global;

// Shared, so the top bar and the menu agree on which action runs.
const running = reactive(new Set<string>());

/**
 * Runs admin actions: asks `confirm` first when the action has one, then `POST /admin/actions/:key`, then a toast with
 * the returned text, or the error message. A second click on a running action does nothing.
 */
export function useAction() {
  async function run(key: string, label: string, question?: string) {
    if (running.has(key)) return;
    if (question && !(await confirm({ title: label, description: question, confirmLabel: label })))
      return;
    running.add(key);
    try {
      const { message } = await client.request<{ message: Text | null }>(
        `/admin/actions/${encodeURIComponent(key)}`,
        { method: "POST" },
      );
      toast.success(text(message ?? undefined) ?? t("actions.done", { label }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("actions.failed", { label }));
    } finally {
      running.delete(key);
    }
  }
  return { run, isRunning: (key: string) => running.has(key) };
}
