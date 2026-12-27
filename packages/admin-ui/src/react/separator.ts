import * as Part from "@ui-sdk/react/separator";
import { styled } from "./styled";

export type { SeparatorOrientation, SeparatorState } from "@ui-sdk/react/separator";

export const Separator: typeof Part.Separator = /* @__PURE__ */ styled(
  Part.Separator,
  "tn-separator",
  [],
  { decorative: true },
);
