import { dialog } from "@ui-sdk/core/dialog";
import type { UiDialogElement } from "@ui-sdk/web/dialog";
import "@ui-sdk/web/dialog";
import { giveClasses } from "./classes";

giveClasses(dialog, "dialog");

export { createDialogController } from "@ui-sdk/core/dialog";
export type { DialogController } from "@ui-sdk/core/dialog";
export type { DialogEvents, UiDialogElement as TenonDialogElement } from "@ui-sdk/web/dialog";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-dialog": UiDialogElement;
  }
}
