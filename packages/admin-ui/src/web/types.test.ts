import { expectTypeOf, it } from "vitest";
import type { TenonDialogElement, TenonMenuElement } from "./index";

it("types the elements by their tag and their events", () => {
  const menu = document.createElement("tenon-menu");
  expectTypeOf(menu).toEqualTypeOf<TenonMenuElement>();
  menu.addEventListener("openchange", (event) => {
    expectTypeOf(event.detail.value).toEqualTypeOf<boolean>();
  });
  expectTypeOf(document.createElement("tenon-dialog")).toEqualTypeOf<TenonDialogElement>();
  expectTypeOf(document.createElement("tenon-switch").checked).toEqualTypeOf<boolean>();
  expectTypeOf(document.createElement("tenon-tabs").value).toEqualTypeOf<string | null>();
});

it("rejects wrong properties", () => {
  // @ts-expect-error `open` is a boolean.
  document.createElement("tenon-dialog").open = "yes";
  // @ts-expect-error `checked` is a boolean.
  document.createElement("tenon-switch").checked = "on";
});
