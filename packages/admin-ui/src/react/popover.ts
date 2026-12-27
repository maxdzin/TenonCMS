import * as Part from "@ui-sdk/react/popover";
import { styled } from "./styled";

export {
  createPopoverController,
  Popover,
  PopoverTrigger,
  PopoverClose,
  PopoverShortcut,
} from "@ui-sdk/react/popover";
export type {
  PopoverArrowState,
  PopoverContentState,
  PopoverController,
  PopoverDismissReason,
  PopoverOpenChangeReason,
  PopoverPayloadChangeReason,
  PopoverShortcutState,
  PopoverTriggerState,
} from "@ui-sdk/react/popover";

export const PopoverContent: typeof Part.PopoverContent = /* @__PURE__ */ styled(
  Part.PopoverContent,
  "tn-popover-content",
  [],
  { sideOffset: 4 },
);
export const PopoverArrow: typeof Part.PopoverArrow = /* @__PURE__ */ styled(
  Part.PopoverArrow,
  "tn-popover-arrow",
);
export const PopoverTitle: typeof Part.PopoverTitle = /* @__PURE__ */ styled(
  Part.PopoverTitle,
  "tn-popover-title",
);
export const PopoverDescription: typeof Part.PopoverDescription = /* @__PURE__ */ styled(
  Part.PopoverDescription,
  "tn-popover-description",
);
