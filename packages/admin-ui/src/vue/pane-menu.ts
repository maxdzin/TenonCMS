import { block, type Block } from "./block";
import {
  PANE_MENU_ITEM_LOOK,
  PANE_MENU_LOOK,
  type PaneMenuItemLook,
  type PaneMenuLook,
} from "../look";

export type { PaneMenuItemLook, PaneMenuLook } from "../look";

export const PaneMenu: Block<"nav", PaneMenuLook> = /* @__PURE__ */ block<"nav", PaneMenuLook>(
  "nav",
  "tn-pane-menu",
  PANE_MENU_LOOK,
);
export const PaneMenuLabel: Block<"h2"> = /* @__PURE__ */ block("h2", "tn-pane-menu-label");
export const PaneMenuItem: Block<"button", PaneMenuItemLook> = /* @__PURE__ */ block<
  "button",
  PaneMenuItemLook
>("button", "tn-pane-menu-item", PANE_MENU_ITEM_LOOK, { type: "button" });
export const PaneMenuItemIcon: Block<"span"> = /* @__PURE__ */ block(
  "span",
  "tn-pane-menu-item-icon",
);
export const PaneMenuItemContent: Block<"span"> = /* @__PURE__ */ block(
  "span",
  "tn-pane-menu-item-content",
);
export const PaneMenuItemLabel: Block<"span"> = /* @__PURE__ */ block(
  "span",
  "tn-pane-menu-item-label",
);
export const PaneMenuItemSubtitle: Block<"span"> = /* @__PURE__ */ block(
  "span",
  "tn-pane-menu-item-subtitle",
);
export const PaneMenuItemEnd: Block<"span"> = /* @__PURE__ */ block(
  "span",
  "tn-pane-menu-item-end",
);
/** A row that stands in for an item while it loads. It holds a `Skeleton` or two. */
export const PaneMenuSkeleton: Block<"div"> = /* @__PURE__ */ block("div", "tn-pane-menu-skeleton");
/** A bar for a search field that stays on top while the list below scrolls. Its parent MUST hold the list as well. */
export const PaneSearch: Block<"div"> = /* @__PURE__ */ block("div", "tn-pane-search");
