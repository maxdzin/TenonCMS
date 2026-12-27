import { type FormEvent, useId, useState } from "react";
import {
  Button,
  DialogClose,
  DialogTrigger,
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  Modal,
} from "tenoncms/admin/ui/react";
import { useTenon } from "tenoncms/admin/react";
import { addQuote, RATINGS } from "../utils/quotes.ts";
import { stars } from "../utils/stars.ts";
import { texts } from "../utils/texts.ts";

const EMPTY = { text: "", author: "", rating: "" };

/** A button that opens a dialog with a form for a new quote. */
export function AddQuote() {
  const tenon = useTenon();
  const t = texts(tenon.locale);
  const form = useId();
  const [open, setOpen] = useState(false);
  const [quote, setQuote] = useState(EMPTY);
  const set = (change: Partial<typeof EMPTY>) => setQuote((now) => ({ ...now, ...change }));
  const ratingLabel = (rating: string) => (rating ? stars(rating) : t("noRating"));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!(await addQuote(quote, tenon))) return;
    setOpen(false);
    setQuote(EMPTY);
  }

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title={t("add")}
      closeLabel={t("close")}
      trigger={<DialogTrigger className="tn-button">{t("add")}</DialogTrigger>}
      footer={
        <>
          <DialogClose className="tn-button" data-variant="outline">
            {t("cancel")}
          </DialogClose>
          <Button type="submit" form={form}>
            {t("save")}
          </Button>
        </>
      }
    >
      <form id={form} className="ex:flex ex:flex-col ex:gap-4" onSubmit={save}>
        <label className="ex:flex ex:flex-col ex:gap-2">
          {t("text")}
          <textarea
            className="input"
            name="text"
            required
            value={quote.text}
            onChange={(event) => set({ text: event.target.value })}
          />
        </label>
        <label className="ex:flex ex:flex-col ex:gap-2">
          {t("author")}
          <input
            className="input"
            name="author"
            value={quote.author}
            onChange={(event) => set({ author: event.target.value })}
          />
        </label>
        <div className="ex:flex ex:flex-col ex:items-start ex:gap-2">
          {t("rating")}
          <Menu>
            <MenuTrigger className="tn-button" data-variant="outline">
              {ratingLabel(quote.rating)}
            </MenuTrigger>
            <MenuContent align="start">
              <MenuRadioGroup
                value={quote.rating}
                onValueChange={(rating) => set({ rating: rating ?? "" })}
                aria-label={t("rating")}
              >
                {RATINGS.map((n) => (
                  <MenuRadioItem key={n} value={n} closeOnSelect>
                    {ratingLabel(n)}
                    <MenuItemIndicator />
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>
        </div>
      </form>
    </Modal>
  );
}
