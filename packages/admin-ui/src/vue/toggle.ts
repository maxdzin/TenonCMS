import * as Part from "@ui-sdk/vue/toggle";
import { TOGGLE_LOOK, type ToggleLook } from "../look";
import { styled, type StyledPart } from "./styled";

export {
  createToggleController,
  createToggleGroupController,
  ToggleIcon,
} from "@ui-sdk/vue/toggle";
export type {
  ToggleController,
  ToggleGroupController,
  ToggleGroupOrientation,
  ToggleGroupState,
  ToggleGroupValueChangeReason,
  ToggleIconState,
  TogglePressedChangeReason,
  TogglePressedState,
  ToggleState,
} from "@ui-sdk/vue/toggle";
export type { ToggleLook } from "../look";

export const Toggle: StyledPart<typeof Part.Toggle, ToggleLook> = /* @__PURE__ */ styled<
  ToggleLook,
  typeof Part.Toggle
>(Part.Toggle, "tn-toggle", TOGGLE_LOOK);
export const ToggleGroup: StyledPart<typeof Part.ToggleGroup, ToggleLook> = /* @__PURE__ */ styled<
  ToggleLook,
  typeof Part.ToggleGroup
>(Part.ToggleGroup, "tn-toggle-group", TOGGLE_LOOK);
