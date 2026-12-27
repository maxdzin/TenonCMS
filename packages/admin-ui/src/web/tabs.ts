import { tabs } from "@ui-sdk/core/tabs";
import type { UiTabsElement } from "@ui-sdk/web/tabs";
import "@ui-sdk/web/tabs";
import { giveClasses } from "./classes";

giveClasses(tabs, "tabs");

export { createTabsController } from "@ui-sdk/core/tabs";
export type { TabsController } from "@ui-sdk/core/tabs";
export type { TabsEvents, UiTabsElement as TenonTabsElement } from "@ui-sdk/web/tabs";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-tabs": UiTabsElement;
  }
}
