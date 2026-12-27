import { toastRegion } from "@ui-sdk/core/toast";
import type { UiToastRegionElement } from "@ui-sdk/web/toast";
import "@ui-sdk/web/toast";
import { giveClasses } from "./classes";

giveClasses(toastRegion, "toast");

export { createToaster } from "@ui-sdk/web/toast";
export type {
  ToastDismissReason,
  Toaster,
  ToastOptions,
  ToastType,
  UiToastRegionElement as TenonToastRegionElement,
} from "@ui-sdk/web/toast";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-toast-region": UiToastRegionElement;
  }
}
