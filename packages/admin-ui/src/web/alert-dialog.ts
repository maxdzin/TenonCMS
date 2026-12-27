import { alertDialog } from "@ui-sdk/core/alert-dialog";
import type { UiAlertDialogElement } from "@ui-sdk/web/alert-dialog";
import "@ui-sdk/web/alert-dialog";
import { giveClasses } from "./classes";

giveClasses(alertDialog, "alert-dialog");

export { createAlertDialogController, createConfirm } from "@ui-sdk/core/alert-dialog";
export type { AlertDialogController, ConfirmOptions } from "@ui-sdk/core/alert-dialog";
export type {
  AlertDialogEvents,
  UiAlertDialogElement as TenonAlertDialogElement,
} from "@ui-sdk/web/alert-dialog";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-alert-dialog": UiAlertDialogElement;
  }
}
