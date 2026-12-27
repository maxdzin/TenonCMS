import type { TenonContext } from "tenoncms/admin";
import "tenoncms/admin/ui/web/dialog";
import "tenoncms/admin/ui/web/menu";
import { addQuote, RATINGS } from "../utils/quotes.ts";
import { stars } from "../utils/stars.ts";
import { texts } from "../utils/texts.ts";

/**
 * Opens a dialog with a form for a new quote inside `el`, and removes it after it closed.
 * Then the focus goes to `[data-action=add]`.
 */
export function openAddQuote(el: HTMLElement, tenon: TenonContext): void {
  const t = texts(tenon.locale);
  const ratingLabel = (rating: string) => (rating ? stars(rating) : t("noRating"));
  const ratings = RATINGS.map(
    (n) => `
      <tenon-menu-radio-item value="${n}" close-on-select>
        ${ratingLabel(n)}<tenon-menu-item-indicator></tenon-menu-item-indicator>
      </tenon-menu-radio-item>`,
  ).join("");

  const dialog = document.createElement("tenon-dialog");
  dialog.setAttribute("default-open", "");
  dialog.innerHTML = `
    <tenon-dialog-backdrop></tenon-dialog-backdrop>
    <tenon-dialog-content final-focus="[data-action=add]">
      <div class="tn-dialog-header"><tenon-dialog-title>${t("add")}</tenon-dialog-title></div>
      <form class="example-form" id="example-add-quote">
        <label>${t("text")} <textarea class="input" name="text" required></textarea></label>
        <label>${t("author")} <input class="input" name="author" /></label>
        <div class="field">
          ${t("rating")}
          <tenon-menu>
            <tenon-menu-trigger>
              <button type="button" class="tn-button" data-variant="outline">${t("noRating")}</button>
            </tenon-menu-trigger>
            <tenon-menu-content align="start" side-offset="8">
              <tenon-menu-radio-group name="rating" default-value="" aria-label="${t("rating")}">
                ${ratings}
              </tenon-menu-radio-group>
            </tenon-menu-content>
          </tenon-menu>
        </div>
      </form>
      <div class="tn-dialog-footer">
        <tenon-dialog-close>
          <button class="tn-button" data-variant="outline">${t("cancel")}</button>
        </tenon-dialog-close>
        <button class="tn-button" form="example-add-quote">${t("save")}</button>
      </div>
      <!-- Last, so that the first field gets the focus. -->
      <tenon-dialog-close>
        <button class="tn-button tn-dialog-x" data-variant="ghost" data-size="icon-sm" aria-label="${t("close")}">✕</button>
      </tenon-dialog-close>
    </tenon-dialog-content>`;

  // Events of the kit do not bubble, so each one is heard on its own element.
  let rating = "";
  dialog.querySelector("tenon-menu-radio-group")!.addEventListener("valuechange", (event) => {
    rating = (event as CustomEvent<{ value: string | null }>).detail.value ?? "";
    dialog.querySelector("tenon-menu-trigger button")!.textContent = ratingLabel(rating);
  });
  dialog.addEventListener("openchangecomplete", (event) => {
    if (!event.detail.value) dialog.remove();
  });
  dialog.querySelector("form")!.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    const quote = { text: String(form.get("text")), author: String(form.get("author")), rating };
    const save = dialog.querySelector<HTMLButtonElement>("[form]")!;
    save.disabled = true;
    if (await addQuote(quote, tenon)) dialog.open = false;
    else save.disabled = false;
  });
  el.append(dialog);
}
