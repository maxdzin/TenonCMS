import type { TenonContext } from "tenoncms/admin";
import { API_BASE, createClient } from "tenoncms/client";
import type { Quote } from "../../types.ts";
import { texts } from "./texts.ts";

const client = createClient();

/** The ratings of the menu in the "Add quote" dialog, the best one first. `""` is no rating. */
export const RATINGS = ["5", "4", "3", "2", "1", ""];

/** Shows a random quote from the plugin's public route. */
export async function showRandomQuote({ toast, locale }: TenonContext): Promise<void> {
  const t = texts(locale);
  const response = await fetch(`${API_BASE}/example/random`);
  if (response.ok) toast(t("randomResult"), { description: await response.text() });
  else toast.error(t("randomFailed"));
}

/**
 * Saves a quote, says so and loads the page's data again.
 * @returns Whether it was saved. A failure is shown to the user.
 */
export async function addQuote(quote: Omit<Quote, "id">, tenon: TenonContext): Promise<boolean> {
  // Without the empty ones, so the collection's defaults apply.
  const data = Object.fromEntries(Object.entries(quote).filter(([, value]) => value));
  return change(() => client.create("quotes", data), "added", tenon);
}

/** Asks first, then deletes the quote, says so and loads the page's data again. */
export async function deleteQuote(quote: Quote, tenon: TenonContext): Promise<void> {
  const t = texts(tenon.locale);
  const yes = await tenon.confirm({
    title: t("deleteTitle"),
    description: quote.text,
    confirmLabel: t("delete"),
    destructive: true,
  });
  if (yes) await change(() => client.delete("quotes", quote.id), "deleted", tenon);
}

async function change(
  write: () => Promise<unknown>,
  done: "added" | "deleted",
  { toast, reload, locale }: TenonContext,
): Promise<boolean> {
  try {
    await write();
  } catch (error) {
    toast.error((error as Error).message);
    return false;
  }
  toast.success(texts(locale)(done));
  await reload();
  return true;
}
