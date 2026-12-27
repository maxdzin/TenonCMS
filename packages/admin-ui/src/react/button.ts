import { Button as Part, type ButtonProps as PartProps } from "@ui-sdk/react/button";
import { BUTTON_LOOK, type ButtonLook } from "../look";
import { styled, type StyledPart } from "./styled";

export type ButtonProps = PartProps & ButtonLook;

export const Button: StyledPart<ButtonProps> = /* @__PURE__ */ styled<PartProps, ButtonLook>(
  Part,
  "tn-button",
  BUTTON_LOOK,
);

export type { ButtonActionDetails, ButtonState } from "@ui-sdk/react/button";
export type { ButtonLook } from "../look";
