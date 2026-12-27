import * as Part from "@ui-sdk/react/scroll-area";
import { styled } from "./styled";

export { createScrollAreaController } from "@ui-sdk/react/scroll-area";
export type {
  ScrollAreaController,
  ScrollAreaScrollToEndState,
  ScrollAreaScrollbarState,
  ScrollAreaState,
  ScrollAreaThumbState,
} from "@ui-sdk/react/scroll-area";

export const ScrollArea: typeof Part.ScrollArea = /* @__PURE__ */ styled(
  Part.ScrollArea,
  "tn-scroll-area",
  [],
  { type: "hover" },
);
export const ScrollAreaViewport: typeof Part.ScrollAreaViewport = /* @__PURE__ */ styled(
  Part.ScrollAreaViewport,
  "tn-scroll-area-viewport",
);
export const ScrollAreaContent: typeof Part.ScrollAreaContent = /* @__PURE__ */ styled(
  Part.ScrollAreaContent,
  "tn-scroll-area-content",
);
export const ScrollAreaScrollbar: typeof Part.ScrollAreaScrollbar = /* @__PURE__ */ styled(
  Part.ScrollAreaScrollbar,
  "tn-scroll-area-scrollbar",
);
export const ScrollAreaThumb: typeof Part.ScrollAreaThumb = /* @__PURE__ */ styled(
  Part.ScrollAreaThumb,
  "tn-scroll-area-thumb",
);
export const ScrollAreaCorner: typeof Part.ScrollAreaCorner = /* @__PURE__ */ styled(
  Part.ScrollAreaCorner,
  "tn-scroll-area-corner",
);
