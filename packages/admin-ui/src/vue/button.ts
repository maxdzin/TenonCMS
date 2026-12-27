import { Button as Part } from "@ui-sdk/vue/button";
import { BUTTON_LOOK, type ButtonLook } from "../look";
import { styled, type StyledPart } from "./styled";

export const Button: StyledPart<typeof Part, ButtonLook> = /* @__PURE__ */ styled<
  ButtonLook,
  typeof Part
>(Part, "tn-button", BUTTON_LOOK);

export type { ButtonActionDetails, ButtonState } from "@ui-sdk/vue/button";
export type { ButtonLook } from "../look";
