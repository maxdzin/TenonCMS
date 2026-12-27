import { block, type Block } from "./block";
import { BUTTON_GROUP_LOOK, type ButtonGroupLook } from "../look";

export type { ButtonGroupLook } from "../look";

export const ButtonGroup: Block<"div", ButtonGroupLook> = /* @__PURE__ */ block<
  "div",
  ButtonGroupLook
>("div", "tn-button-group", BUTTON_GROUP_LOOK, { role: "group" });
export const ButtonGroupText: Block<"div"> = /* @__PURE__ */ block("div", "tn-button-group-text");
export const ButtonGroupSeparator: Block<"div"> = /* @__PURE__ */ block(
  "div",
  "tn-button-group-separator",
);
