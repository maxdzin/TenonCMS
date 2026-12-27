import * as Part from "@ui-sdk/react/toast";
import { styled } from "./styled";

export { createToaster, ToastClose } from "@ui-sdk/react/toast";
export type { ToastDismissReason, Toaster, ToastOptions, ToastType } from "@ui-sdk/react/toast";

export const Toast: typeof Part.Toast = /* @__PURE__ */ styled(Part.Toast, "tn-toast");
export const ToastAction: typeof Part.ToastAction = /* @__PURE__ */ styled(
  Part.ToastAction,
  "tn-toast-action",
);
export const ToastDescription: typeof Part.ToastDescription = /* @__PURE__ */ styled(
  Part.ToastDescription,
  "tn-toast-description",
);
export const ToastRegion: typeof Part.ToastRegion = /* @__PURE__ */ styled(
  Part.ToastRegion,
  "tn-toast-region",
);
export const ToastTitle: typeof Part.ToastTitle = /* @__PURE__ */ styled(
  Part.ToastTitle,
  "tn-toast-title",
);
