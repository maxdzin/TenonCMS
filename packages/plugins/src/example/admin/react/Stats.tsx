import { useState } from "react";
import type { PageContext } from "tenoncms/admin";
import {
  Button,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "tenoncms/admin/ui/react";
import { API_BASE } from "tenoncms/client";
import type { Stats as StatsData } from "../../types.ts";
import { deleteQuote, showRandomQuote } from "../utils/quotes.ts";
import { stars } from "../utils/stars.ts";
import { texts } from "../utils/texts.ts";
import { AddQuote } from "./AddQuote.tsx";
import { Divider } from "./Divider.tsx";
import "./tailwind.css";

/** The stats page from its `load` data, with a rating chart and some links. */
export function Stats({ data, tenon }: PageContext<StatsData>) {
  const t = texts(tenon.locale);
  const max = Math.max(1, ...data.ratings);
  // The rating whose bar was clicked; clicking it again clears the filter.
  const [rating, setRating] = useState<number>();
  const shown = rating ? data.quotes.filter((q) => q.rating === String(rating)) : data.quotes;
  const open = (path: string) => tenon.navigate(tenon.base + path);
  return (
    <div className="ex:mx-auto ex:my-5 ex:max-w-200">
      <div className="ex:mb-4 ex:flex ex:flex-wrap ex:justify-end ex:gap-2">
        {/* A handler that returns a promise keeps its button pending. */}
        <Button variant="outline" onClick={() => tenon.reload()}>
          {t("refresh")}
        </Button>
        <Button variant="outline" onClick={() => showRandomQuote(tenon)}>
          {t("random")}
        </Button>
        {/* The classes of the kit work on any element. */}
        <a
          className="tn-button"
          data-variant="outline"
          href={`${API_BASE}/example/quotes.csv`}
          download
        >
          {t("csv")}
        </a>
        <AddQuote />
      </div>
      <Divider />
      <p>{t("summary", { count: data.count, changes: data.changes })}</p>
      <Divider />
      <h2 className="ex:mt-4 ex:font-semibold">{t("ratings")}</h2>
      <ul className="ex:mt-2 ex:flex ex:flex-col-reverse ex:gap-1">
        {data.ratings.map((count, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={rating === i + 1}
              onClick={() => setRating(rating === i + 1 ? undefined : i + 1)}
              className={`ex:flex ex:w-full ex:cursor-pointer ex:items-center ex:gap-2 ex:rounded ex:px-1 ex:py-0.5 ex:text-left ex:hover:bg-neutral-500/10 ${
                rating === i + 1 ? "ex:bg-amber-500/15" : rating ? "ex:opacity-50" : ""
              }`}
            >
              <span className="ex:w-8 ex:text-sm">{i + 1}★</span>
              <span className="ex:h-4 ex:flex-1 ex:rounded ex:bg-neutral-500/15">
                <span
                  className="ex:block ex:h-full ex:rounded ex:bg-amber-500"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </span>
              <span className="ex:w-8 ex:text-right ex:text-sm">{count}</span>
            </button>
          </li>
        ))}
      </ul>
      <Divider />
      <h2 className="ex:mt-4 ex:font-semibold">
        {rating ? t("rated", { n: rating }) : t("quotes")}
      </h2>
      {!shown.length && <p>{t("none")}</p>}
      <ul className="ex:mt-2">
        {shown.map((quote) => (
          <li
            key={quote.id}
            className="ex:flex ex:items-center ex:gap-3 ex:border-b ex:border-neutral-500/15 ex:py-1"
          >
            <a
              className="ex:min-w-0 ex:flex-1 ex:truncate ex:underline"
              href={`${tenon.base}/example/quotes/${quote.id}`}
            >
              {quote.text}
            </a>
            <span className="ex:text-sm ex:opacity-70">{quote.author}</span>
            <span className="ex:tracking-widest ex:text-amber-500">{stars(quote.rating)}</span>
            <Menu>
              <MenuTrigger
                className="tn-button"
                data-variant="ghost"
                data-size="icon-sm"
                aria-label={t("menu", { text: quote.text ?? "" })}
              >
                ⋯
              </MenuTrigger>
              <MenuContent align="end">
                <MenuItem onClick={() => open(`/example/quotes/${quote.id}`)}>{t("open")}</MenuItem>
                <MenuItem onClick={() => open(`/content/collections/quotes/${quote.id}`)}>
                  {t("edit")}
                </MenuItem>
                <MenuSeparator />
                {/* `void` closes the menu at once. The mark leaves this item to a person when an agent uses the page. */}
                <MenuItem
                  destructive
                  data-agent-confirm={t("deleteTitle")}
                  onClick={() => void deleteQuote(quote, tenon)}
                >
                  {t("delete")}
                </MenuItem>
              </MenuContent>
            </Menu>
          </li>
        ))}
      </ul>
    </div>
  );
}
