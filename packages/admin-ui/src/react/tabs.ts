import * as Part from "@ui-sdk/react/tabs";
import { styled } from "./styled";

export { createTabsController } from "@ui-sdk/react/tabs";
export type {
  TabsController,
  TabsOrientation,
  TabsState,
  TabsTabState,
  TabsPanelState,
  TabsValueChangeReason,
} from "@ui-sdk/react/tabs";

export const Tabs: typeof Part.Tabs = /* @__PURE__ */ styled(Part.Tabs, "tn-tabs");
export const TabsList: typeof Part.TabsList = /* @__PURE__ */ styled(Part.TabsList, "tn-tabs-list");
export const TabsPanel: typeof Part.TabsPanel = /* @__PURE__ */ styled(
  Part.TabsPanel,
  "tn-tabs-panel",
);
export const TabsTab: typeof Part.TabsTab = /* @__PURE__ */ styled(Part.TabsTab, "tn-tabs-tab");
