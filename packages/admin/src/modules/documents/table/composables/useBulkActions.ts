import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { confirm } from "@/shared/confirm";
import { toast } from "@/shared/toast";
import type { BulkAction } from "../../../../../../core/src/collections/endpoints/bulk.endpoint";
import type { LinkedReference } from "../../../../../../core/src/errors";
import { client } from "@/shared/api";
import { confirmLinkedDeletion } from "@/shared/linked-deletion";

/**
 * Publishes, unpublishes or deletes documents with one request. The server changes each one on its own, so one that
 * fails does not stop the others. The links a delete would break are confirmed once for all documents, which then go
 * again with `allowBrokenLinks`. A toast counts what changed and names the first failure. `after()` runs last, also
 * after an error.
 * @param locale The language that `publish` and `unpublish` change, `undefined` for a collection without languages.
 */
export function useBulkActions(
  name: string,
  locale: () => string | undefined,
  after: () => Promise<void>,
) {
  const { t } = useI18n();
  const busy = ref(false);

  async function bulk(action: BulkAction, ids: string[]) {
    busy.value = true;
    try {
      const language = locale();
      const options = action === "delete" || !language ? {} : { locale: language };
      const first = await client.bulk(name, action, ids, options);
      const linked = first.failed.filter((f) => f.code === "LINKED_CONTENT");
      let done = first.done;
      let failed = first.failed.filter((f) => f.code !== "LINKED_CONTENT");

      const references = linked.flatMap((f) => (f.references ?? []) as LinkedReference[]);
      if (linked.length && (await confirmLinkedDeletion(references))) {
        const retry = linked.map((f) => f.id);
        const again = await client.bulk(name, "delete", retry, { allowBrokenLinks: true });
        done = [...done, ...again.done];
        failed = [...failed, ...again.failed];
      }

      if (done.length) toast.success(t("table.done", { count: done.length }));
      if (failed.length)
        toast.error(t("table.failed", { count: failed.length, message: failed[0]!.message }));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      busy.value = false;
      await after();
    }
  }

  async function askDelete(ids: string[]) {
    const confirmed = await confirm({
      title: t("table.deleteTitle", { count: ids.length }, ids.length),
      description: t("table.deleteText"),
      confirmLabel: t("common.delete"),
      destructive: true,
    });
    if (confirmed) await bulk("delete", ids);
  }

  return { busy, bulk, askDelete };
}
