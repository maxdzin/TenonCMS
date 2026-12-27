import * as Part from "@ui-sdk/react/checkbox";
import { styled } from "./styled";

export { createCheckboxController, createCheckboxGroupController } from "@ui-sdk/react/checkbox";
export type {
  CheckboxCheckedChangeReason,
  CheckboxController,
  CheckboxGroupController,
  CheckboxGroupState,
  CheckboxGroupValueChangeReason,
  CheckboxIndicatorState,
  CheckboxState,
  CheckedState,
} from "@ui-sdk/react/checkbox";

export const Checkbox: typeof Part.Checkbox = /* @__PURE__ */ styled(Part.Checkbox, "tn-checkbox");
export const CheckboxIndicator: typeof Part.CheckboxIndicator = /* @__PURE__ */ styled(
  Part.CheckboxIndicator,
  "tn-checkbox-indicator",
);
export const CheckboxGroup: typeof Part.CheckboxGroup = /* @__PURE__ */ styled(
  Part.CheckboxGroup,
  "tn-checkbox-group",
);
