import type { ConfirmQuestion } from "../../../../core/src/admin/index.d.ts";

type Translate = (key: string, named: Record<string, unknown>) => string;

/** The question before media is deleted: about one file by its `name`, or about `count` files and folders. */
export function deleteQuestion(
  t: Translate,
  target: { name: string } | { count: number },
): ConfirmQuestion {
  const one = "name" in target;
  return {
    title: t(one ? "media.deleteTitle" : "media.deleteSelectedTitle", target),
    description: t(one ? "media.deleteText" : "media.deleteSelectedText", {}),
    confirmLabel: t("common.delete", {}),
    destructive: true,
  };
}
