import type { ComponentProps } from "react";
import * as Part from "@ui-sdk/react/dialog";
import { SHEET_LOOK, type SheetLook } from "../look";
import { styled, type StyledPart } from "./styled";

/*
 * A dialog at an edge of the page. It is UI SDK's Dialog with another look, so props, events and controllers are the
 * same.
 */
export {
  createDialogController as createSheetController,
  Dialog as Sheet,
  DialogClose as SheetClose,
  DialogTrigger as SheetTrigger,
} from "@ui-sdk/react/dialog";
export type {
  DialogContentState as SheetContentState,
  DialogController as SheetController,
} from "@ui-sdk/react/dialog";
export type { SheetLook } from "../look";

export const SheetBackdrop: typeof Part.DialogBackdrop = /* @__PURE__ */ styled(
  Part.DialogBackdrop,
  "tn-sheet-backdrop",
);
type SheetContentPartProps = ComponentProps<typeof Part.DialogContent>;
export type SheetContentProps = SheetContentPartProps & SheetLook;
export const SheetContent: StyledPart<SheetContentProps> = /* @__PURE__ */ styled<
  SheetContentPartProps,
  SheetLook
>(Part.DialogContent, "tn-sheet-content", SHEET_LOOK);
export const SheetDescription: typeof Part.DialogDescription = /* @__PURE__ */ styled(
  Part.DialogDescription,
  "tn-sheet-description",
);
export const SheetTitle: typeof Part.DialogTitle = /* @__PURE__ */ styled(
  Part.DialogTitle,
  "tn-sheet-title",
);
