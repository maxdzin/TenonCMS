import * as Part from "@ui-sdk/react/switch";
import type { ComponentProps } from "react";
import { SWITCH_LOOK, type SwitchLook } from "../look";
import { styled, type StyledPart } from "./styled";

export { createSwitchController } from "@ui-sdk/react/switch";
export type {
  SwitchCheckedChangeReason,
  SwitchController,
  SwitchState,
} from "@ui-sdk/react/switch";
export type { SwitchLook } from "../look";

type PartProps = ComponentProps<typeof Part.Switch>;
export type SwitchProps = PartProps & SwitchLook;

export const Switch: StyledPart<SwitchProps> = /* @__PURE__ */ styled<PartProps, SwitchLook>(
  Part.Switch,
  "tn-switch",
  SWITCH_LOOK,
);
export const SwitchThumb: typeof Part.SwitchThumb = /* @__PURE__ */ styled(
  Part.SwitchThumb,
  "tn-switch-thumb",
);
