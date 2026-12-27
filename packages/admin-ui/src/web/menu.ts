import { menu } from "@ui-sdk/core/menu";
import type { UiMenuElement, UiMenuSubElement } from "@ui-sdk/web/menu";
import "@ui-sdk/web/menu";
import { giveClasses } from "./classes";

giveClasses(menu, "menu");

export { createMenuController } from "@ui-sdk/core/menu";
export type { MenuController } from "@ui-sdk/core/menu";
export type {
  MenuEvents,
  UiMenuElement as TenonMenuElement,
  UiMenuSubElement as TenonMenuSubElement,
} from "@ui-sdk/web/menu";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-menu": UiMenuElement;
    "tenon-menu-sub": UiMenuSubElement;
  }
}
