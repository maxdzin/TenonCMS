import * as Part from "@ui-sdk/react/number-input";
import { styled } from "./styled";

export {
  createNumberInputController,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "@ui-sdk/react/number-input";
export type {
  NumberInputButtonState,
  NumberInputController,
  NumberInputState,
  NumberInputValueChangeReason,
} from "@ui-sdk/react/number-input";

export const NumberInput: typeof Part.NumberInput = /* @__PURE__ */ styled(
  Part.NumberInput,
  "tn-number-input",
);
export const NumberInputGroup: typeof Part.NumberInputGroup = /* @__PURE__ */ styled(
  Part.NumberInputGroup,
  "tn-number-input-group",
);
export const NumberInputControl: typeof Part.NumberInputControl = /* @__PURE__ */ styled(
  Part.NumberInputControl,
  "tn-number-input-control",
);
export const NumberInputDecrement: typeof Part.NumberInputDecrement = /* @__PURE__ */ styled(
  Part.NumberInputDecrement,
  "tn-number-input-decrement",
);
export const NumberInputIncrement: typeof Part.NumberInputIncrement = /* @__PURE__ */ styled(
  Part.NumberInputIncrement,
  "tn-number-input-increment",
);
