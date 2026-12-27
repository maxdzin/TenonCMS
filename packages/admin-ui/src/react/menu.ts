import * as Part from "@ui-sdk/react/menu";
import { styled } from "./styled";

export {
  createMenuController,
  Menu,
  MenuGroup,
  MenuRadioGroup,
  MenuSub,
  MenuTrigger,
} from "@ui-sdk/react/menu";
export type {
  MenuActionDetails,
  MenuContentState,
  MenuController,
  MenuItemState,
  MenuOpenChangeReason,
} from "@ui-sdk/react/menu";

export const MenuCheckboxItem: typeof Part.MenuCheckboxItem = /* @__PURE__ */ styled(
  Part.MenuCheckboxItem,
  "tn-menu-checkbox-item",
);
export const MenuContent: typeof Part.MenuContent = /* @__PURE__ */ styled(
  Part.MenuContent,
  "tn-menu-content",
  [],
  { sideOffset: 8 },
);
export const MenuGroupLabel: typeof Part.MenuGroupLabel = /* @__PURE__ */ styled(
  Part.MenuGroupLabel,
  "tn-menu-group-label",
);
export const MenuItem: typeof Part.MenuItem = /* @__PURE__ */ styled(Part.MenuItem, "tn-menu-item");
export const MenuItemIndicator: typeof Part.MenuItemIndicator = /* @__PURE__ */ styled(
  Part.MenuItemIndicator,
  "tn-menu-item-indicator",
);
export const MenuRadioItem: typeof Part.MenuRadioItem = /* @__PURE__ */ styled(
  Part.MenuRadioItem,
  "tn-menu-radio-item",
);
export const MenuSeparator: typeof Part.MenuSeparator = /* @__PURE__ */ styled(
  Part.MenuSeparator,
  "tn-menu-separator",
);
export const MenuShortcut: typeof Part.MenuShortcut = /* @__PURE__ */ styled(
  Part.MenuShortcut,
  "tn-menu-shortcut",
);
export const MenuSubContent: typeof Part.MenuSubContent = /* @__PURE__ */ styled(
  Part.MenuSubContent,
  "tn-menu-content",
);
export const MenuSubTrigger: typeof Part.MenuSubTrigger = /* @__PURE__ */ styled(
  Part.MenuSubTrigger,
  "tn-menu-sub-trigger",
);
