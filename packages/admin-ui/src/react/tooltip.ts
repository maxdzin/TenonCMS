import * as Part from "@ui-sdk/react/tooltip";
import { styled } from "./styled";

export { createTooltipController, Tooltip, TooltipTrigger } from "@ui-sdk/react/tooltip";
export type {
  TooltipArrowState,
  TooltipContentState,
  TooltipController,
  TooltipOpenChangeReason,
  TooltipPayloadChangeReason,
  TooltipShortcutState,
  TooltipTriggerState,
} from "@ui-sdk/react/tooltip";

export const TooltipContent: typeof Part.TooltipContent = /* @__PURE__ */ styled(
  Part.TooltipContent,
  "tn-tooltip-content",
  [],
  { sideOffset: 10 },
);
export const TooltipArrow: typeof Part.TooltipArrow = /* @__PURE__ */ styled(
  Part.TooltipArrow,
  "tn-tooltip-arrow",
);
export const TooltipShortcut: typeof Part.TooltipShortcut = /* @__PURE__ */ styled(
  Part.TooltipShortcut,
  "tn-tooltip-shortcut",
);
