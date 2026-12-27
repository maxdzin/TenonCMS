import * as Part from "@ui-sdk/vue/radio";
import { styled } from "./styled";

export { createRadioGroupController } from "@ui-sdk/vue/radio";
export type {
  RadioGroupController,
  RadioGroupState,
  RadioGroupValueChangeReason,
  RadioIndicatorState,
  RadioState,
} from "@ui-sdk/vue/radio";

export const Radio: typeof Part.Radio = /* @__PURE__ */ styled(Part.Radio, "tn-radio");
export const RadioGroup: typeof Part.RadioGroup = /* @__PURE__ */ styled(
  Part.RadioGroup,
  "tn-radio-group",
);
export const RadioIndicator: typeof Part.RadioIndicator = /* @__PURE__ */ styled(
  Part.RadioIndicator,
  "tn-radio-indicator",
);
