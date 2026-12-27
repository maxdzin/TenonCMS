import { block, type Block } from "./block";
import { CARD_LOOK, type CardLook } from "../look";

export type { CardLook } from "../look";

export const Card: Block<"div", CardLook> = /* @__PURE__ */ block<"div", CardLook>(
  "div",
  "tn-card",
  CARD_LOOK,
);
export const CardHeader: Block<"div"> = /* @__PURE__ */ block("div", "tn-card-header");
export const CardTitle: Block<"div"> = /* @__PURE__ */ block("div", "tn-card-title");
export const CardDescription: Block<"div"> = /* @__PURE__ */ block("div", "tn-card-description");
export const CardAction: Block<"div"> = /* @__PURE__ */ block("div", "tn-card-action");
export const CardContent: Block<"div"> = /* @__PURE__ */ block("div", "tn-card-content");
export const CardFooter: Block<"div"> = /* @__PURE__ */ block("div", "tn-card-footer");
