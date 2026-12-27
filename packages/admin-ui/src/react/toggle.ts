import * as Part from "@ui-sdk/react/toggle";
import type { ComponentProps } from "react";
import { TOGGLE_LOOK, type ToggleLook } from "../look";
import { styled, type StyledPart } from "./styled";

export {
  createToggleController,
  createToggleGroupController,
  ToggleIcon,
} from "@ui-sdk/react/toggle";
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
} from "@ui-sdk/react/toggle";
export type { ToggleLook } from "../look";

type TogglePartProps = ComponentProps<typeof Part.Toggle>;
export type ToggleProps = TogglePartProps & ToggleLook;
export const Toggle: StyledPart<ToggleProps> = /* @__PURE__ */ styled<TogglePartProps, ToggleLook>(
  Part.Toggle,
  "tn-toggle",
  TOGGLE_LOOK,
);
type ToggleGroupPartProps = ComponentProps<typeof Part.ToggleGroup>;
export type ToggleGroupProps = ToggleGroupPartProps & ToggleLook;
export const ToggleGroup: StyledPart<ToggleGroupProps> = /* @__PURE__ */ styled<
  ToggleGroupPartProps,
  ToggleLook
>(Part.ToggleGroup, "tn-toggle-group", TOGGLE_LOOK);
