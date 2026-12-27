import * as Part from "@ui-sdk/vue/separator";
import { styled } from "./styled";

export type { SeparatorOrientation, SeparatorState } from "@ui-sdk/vue/separator";

export const Separator: typeof Part.Separator = /* @__PURE__ */ styled(
  Part.Separator,
  "tn-separator",
  [],
  { decorative: true },
);
