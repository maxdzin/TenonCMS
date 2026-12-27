import * as Part from "@ui-sdk/react/alert-dialog";
import { styled } from "./styled";

export {
  AlertDialog,
  AlertDialogClose,
  AlertDialogTrigger,
  createAlertDialogController,
  createConfirm,
} from "@ui-sdk/react/alert-dialog";
export type {
  AlertDialogContentState,
  AlertDialogController,
  AlertDialogOpenChangeReason,
  ConfirmOptions,
} from "@ui-sdk/react/alert-dialog";

export const AlertDialogBackdrop: typeof Part.AlertDialogBackdrop = /* @__PURE__ */ styled(
  Part.AlertDialogBackdrop,
  "tn-alert-dialog-backdrop",
);
export const AlertDialogContent: typeof Part.AlertDialogContent = /* @__PURE__ */ styled(
  Part.AlertDialogContent,
  "tn-alert-dialog-content",
);
export const AlertDialogDescription: typeof Part.AlertDialogDescription = /* @__PURE__ */ styled(
  Part.AlertDialogDescription,
  "tn-alert-dialog-description",
);
export const AlertDialogTitle: typeof Part.AlertDialogTitle = /* @__PURE__ */ styled(
  Part.AlertDialogTitle,
  "tn-alert-dialog-title",
);
