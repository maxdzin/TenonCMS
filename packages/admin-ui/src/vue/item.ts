import { block, type Block } from "./block";
import { ITEM_LOOK, ITEM_MEDIA_LOOK, type ItemLook, type ItemMediaLook } from "../look";

export type { ItemLook, ItemMediaLook } from "../look";

export const Item: Block<"div", ItemLook> = /* @__PURE__ */ block<"div", ItemLook>(
  "div",
  "tn-item",
  ITEM_LOOK,
);
export const ItemGroup: Block<"div"> = /* @__PURE__ */ block("div", "tn-item-group", [], {
  role: "list",
});
export const ItemMedia: Block<"div", ItemMediaLook> = /* @__PURE__ */ block<"div", ItemMediaLook>(
  "div",
  "tn-item-media",
  ITEM_MEDIA_LOOK,
);
export const ItemContent: Block<"div"> = /* @__PURE__ */ block("div", "tn-item-content");
export const ItemTitle: Block<"div"> = /* @__PURE__ */ block("div", "tn-item-title");
export const ItemDescription: Block<"p"> = /* @__PURE__ */ block("p", "tn-item-description");
export const ItemActions: Block<"div"> = /* @__PURE__ */ block("div", "tn-item-actions");
export const ItemHeader: Block<"div"> = /* @__PURE__ */ block("div", "tn-item-header");
export const ItemFooter: Block<"div"> = /* @__PURE__ */ block("div", "tn-item-footer");
