import type { Mount, PageContext } from "tenoncms/admin";
import "tenoncms/admin/ui/web/menu";
import { API_BASE } from "tenoncms/client";
import { deleteQuote, showRandomQuote } from "../utils/quotes.ts";
import { stars } from "../utils/stars.ts";
import type { Stats } from "../../types.ts";
import { esc } from "../utils/esc.ts";
import { texts } from "../utils/texts.ts";
import { openAddQuote } from "./openAddQuote.ts";
import { addStyles } from "./styles.ts";

/** Renders the stats page from its `load` data, with a rating chart and some links. */
export const mountStats: Mount<PageContext<Stats>> = (el, ctx) => {
  addStyles();
  // Apart from the dialog, which stays open and keeps its text while the page renders again.
  const root = el.appendChild(document.createElement("div"));
  root.className = "example-page";
  // The rating whose bar was clicked; clicking it again clears the filter.
  let rating: number | undefined;
  const render = (page: PageContext<Stats>) => {
    const { data, tenon } = page;
    const t = texts(tenon.locale);
    const max = Math.max(1, ...data.ratings);
    const rows = data.ratings
      .map(
        (count, i) => `
          <li>
            <button type="button" data-rating="${i + 1}" aria-pressed="${rating === i + 1}">
              <span class="label">${i + 1}★</span>
              <span class="track"><span class="bar" style="width:${(count / max) * 100}%"></span></span>
              <span class="value">${count}</span>
            </button>
          </li>`,
      )
      .join("");
    const shown = rating ? data.quotes.filter((q) => q.rating === String(rating)) : data.quotes;
    const quotes = shown
      .map(
        (q) => `
          <li>
            <a href="${tenon.base}/example/quotes/${esc(q.id)}">${esc(q.text)}</a>
            <span class="meta">${esc(q.author)}</span>
            <span class="stars">${stars(q.rating)}</span>
            <tenon-menu data-quote="${esc(q.id)}">
              <tenon-menu-trigger>
                <button type="button" class="tn-button" data-variant="ghost" data-size="icon-sm" aria-label="${esc(t("menu", { text: q.text ?? "" }))}">⋯</button>
              </tenon-menu-trigger>
              <tenon-menu-content align="end" side-offset="8">
                <tenon-menu-item value="open">${t("open")}</tenon-menu-item>
                <tenon-menu-item value="edit">${t("edit")}</tenon-menu-item>
                <tenon-menu-separator></tenon-menu-separator>
                <!-- The mark leaves this item to a person when an agent uses the page. -->
                <tenon-menu-item value="delete" destructive data-agent-confirm="${t("deleteTitle")}">${t("delete")}</tenon-menu-item>
              </tenon-menu-content>
            </tenon-menu>
          </li>`,
      )
      .join("");
    root.innerHTML = `
        <div class="links">
          <button class="tn-button" data-variant="outline" type="button" data-action="reload">${t("refresh")}</button>
          <button class="tn-button" data-variant="outline" type="button" data-action="random">${t("random")}</button>
          <a class="tn-button" data-variant="outline" href="${API_BASE}/example/quotes.csv" download>${t("csv")}</a>
          <button class="tn-button" type="button" data-action="add">${t("add")}</button>
        </div>
        <hr />
        <p>${t("summary", { count: data.count, changes: data.changes })}</p>
        <hr />
        <h2>${t("ratings")}</h2>
        <ul class="chart"${rating ? " data-filtered" : ""}>${rows}</ul>
        <hr />
        <h2>${rating ? t("rated", { n: rating }) : t("quotes")}</h2>
        ${shown.length ? "" : `<p>${t("none")}</p>`}
        <ul class="quotes">${quotes}</ul>`;
    for (const button of root.querySelectorAll<HTMLElement>("[data-rating]")) {
      button.onclick = () => {
        const n = Number(button.dataset.rating);
        rating = rating === n ? undefined : n;
        render(page);
        root.querySelector<HTMLElement>(`[data-rating="${n}"]`)!.focus();
      };
    }
    const actions: Record<string, () => unknown> = {
      reload: () => tenon.reload(),
      random: () => showRandomQuote(tenon),
      add: () => openAddQuote(el, tenon),
    };
    for (const button of root.querySelectorAll<HTMLElement>("[data-action]"))
      button.onclick = actions[button.dataset.action!];

    for (const menu of root.querySelectorAll("tenon-menu")) {
      const quote = data.quotes.find((q) => q.id === menu.dataset.quote)!;
      const run: Record<string, () => void> = {
        open: () => tenon.navigate(`${tenon.base}/example/quotes/${quote.id}`),
        edit: () => tenon.navigate(`${tenon.base}/content/collections/quotes/${quote.id}`),
        delete: () => void deleteQuote(quote, tenon),
      };
      menu.addEventListener("action", (event) => run[event.detail.value]?.());
    }
  };
  render(ctx);
  return { update: render, unmount: () => (el.innerHTML = "") };
};
