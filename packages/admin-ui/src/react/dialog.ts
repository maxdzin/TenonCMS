import * as Part from "@ui-sdk/react/dialog";
import { styled } from "./styled";

export { createDialogController, Dialog, DialogClose, DialogTrigger } from "@ui-sdk/react/dialog";
export type {
  DialogContentState,
  DialogController,
  DialogDismissAttemptDetails,
  DialogOpenChangeReason,
} from "@ui-sdk/react/dialog";

export const DialogBackdrop: typeof Part.DialogBackdrop = /* @__PURE__ */ styled(
  Part.DialogBackdrop,
  "tn-dialog-backdrop",
);
export const DialogContent: typeof Part.DialogContent = /* @__PURE__ */ styled(
  Part.DialogContent,
  "tn-dialog-content",
);
export const DialogDescription: typeof Part.DialogDescription = /* @__PURE__ */ styled(
  Part.DialogDescription,
  "tn-dialog-description",
);
export const DialogTitle: typeof Part.DialogTitle = /* @__PURE__ */ styled(
  Part.DialogTitle,
  "tn-dialog-title",
);
