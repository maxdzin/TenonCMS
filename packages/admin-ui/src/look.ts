/** The looks of Button. An absent value means `default`. */
export interface ButtonLook {
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
}

export const BUTTON_LOOK = ["variant", "size"] as const satisfies (keyof ButtonLook)[];

/** The looks of Switch. An absent value means `default`. */
export interface SwitchLook {
  size?: "default" | "sm";
}

export const SWITCH_LOOK = ["size"] as const satisfies (keyof SwitchLook)[];

/** Where the label sits. An absent value means `vertical`. `responsive` puts it aside in a wide `FieldGroup`. */
export interface FieldLook {
  orientation?: "vertical" | "horizontal" | "responsive";
}

export const FIELD_LOOK = ["orientation"] as const satisfies (keyof FieldLook)[];

/** The looks of FieldLegend. An absent value means `legend`. `label` is as small as the label of a field. */
export interface FieldLegendLook {
  variant?: "legend" | "label";
}

export const FIELD_LEGEND_LOOK = ["variant"] as const satisfies (keyof FieldLegendLook)[];

/** The looks of Toggle, and of all toggles in a ToggleGroup. An absent value means `default`. */
export interface ToggleLook {
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
}

export const TOGGLE_LOOK = ["variant", "size"] as const satisfies (keyof ToggleLook)[];

/** The looks of Avatar. An absent value means `default`. */
export interface AvatarLook {
  size?: "default" | "sm" | "lg";
}

export const AVATAR_LOOK = ["size"] as const satisfies (keyof AvatarLook)[];

/** The looks of NativeSelect. An absent value means `default`. */
export interface NativeSelectLook {
  size?: "default" | "sm";
}

/** The looks of Card. An absent value means `default`. */
export interface CardLook {
  size?: "default" | "sm";
}

export const CARD_LOOK = ["size"] as const satisfies (keyof CardLook)[];

/** The looks of Item. An absent value means `default`. */
export interface ItemLook {
  variant?: "default" | "outline" | "muted";
  size?: "default" | "sm" | "xs";
}

export const ITEM_LOOK = ["variant", "size"] as const satisfies (keyof ItemLook)[];

/** The looks of ItemMedia. An absent value means `default`. */
export interface ItemMediaLook {
  variant?: "default" | "icon" | "image";
}

export const ITEM_MEDIA_LOOK = ["variant"] as const satisfies (keyof ItemMediaLook)[];

/** Which side of the input an addon sits on. An absent value means `inline-start`. */
export interface InputGroupAddonLook {
  align?: "inline-start" | "inline-end" | "block-start" | "block-end";
}

export const INPUT_GROUP_ADDON_LOOK = ["align"] as const satisfies (keyof InputGroupAddonLook)[];

/** Which way the buttons run. An absent value means `horizontal`. */
export interface ButtonGroupLook {
  orientation?: "horizontal" | "vertical";
}

export const BUTTON_GROUP_LOOK = ["orientation"] as const satisfies (keyof ButtonGroupLook)[];

/** The edge that a sheet comes from. An absent value means `right`. */
export interface SheetLook {
  side?: "top" | "right" | "bottom" | "left";
}

export const SHEET_LOOK = ["side"] as const satisfies (keyof SheetLook)[];

/** How much room the rows take. An absent value means `normal`. `compact` hides subtitles, `detailed` wraps them. */
export interface PaneMenuLook {
  layout?: "compact" | "normal" | "detailed";
}

export const PANE_MENU_LOOK = ["layout"] as const satisfies (keyof PaneMenuLook)[];

/** Whether the row is the one that shows next to the list. */
export interface PaneMenuItemLook {
  active?: boolean;
}

export const PANE_MENU_ITEM_LOOK = ["active"] as const satisfies (keyof PaneMenuItemLook)[];
