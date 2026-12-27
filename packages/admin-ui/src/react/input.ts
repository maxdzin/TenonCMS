import * as Part from "@ui-sdk/react/input";
import { styled } from "./styled";
import { block, type Block } from "./block";
import { INPUT_GROUP_ADDON_LOOK, type InputGroupAddonLook } from "../look";

export type { InputGroupAddonLook } from "../look";
export { createInputController } from "@ui-sdk/react/input";
export type {
  InputController,
  InputGroupState,
  InputState,
  InputValueChangeReason,
} from "@ui-sdk/react/input";

export const Input: typeof Part.Input = /* @__PURE__ */ styled(Part.Input, "tn-input");
export const InputGroup: typeof Part.InputGroup = /* @__PURE__ */ styled(
  Part.InputGroup,
  "tn-input-group",
);
export const InputClear: typeof Part.InputClear = /* @__PURE__ */ styled(
  Part.InputClear,
  "tn-input-clear",
);
export const InputGroupAddon: Block<"div", InputGroupAddonLook> = /* @__PURE__ */ block<
  "div",
  InputGroupAddonLook
>("div", "tn-input-group-addon", INPUT_GROUP_ADDON_LOOK);
