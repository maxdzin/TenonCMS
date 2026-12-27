import * as Part from "@ui-sdk/vue/switch";
import { SWITCH_LOOK, type SwitchLook } from "../look";
import { styled, type StyledPart } from "./styled";

export { createSwitchController } from "@ui-sdk/vue/switch";
export type { SwitchCheckedChangeReason, SwitchController, SwitchState } from "@ui-sdk/vue/switch";
export type { SwitchLook } from "../look";

export const Switch: StyledPart<typeof Part.Switch, SwitchLook> = /* @__PURE__ */ styled<
  SwitchLook,
  typeof Part.Switch
>(Part.Switch, "tn-switch", SWITCH_LOOK);
export const SwitchThumb: typeof Part.SwitchThumb = /* @__PURE__ */ styled(
  Part.SwitchThumb,
  "tn-switch-thumb",
);
