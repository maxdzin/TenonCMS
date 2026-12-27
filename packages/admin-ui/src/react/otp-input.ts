import * as Part from "@ui-sdk/react/otp-input";
import { styled } from "./styled";

export { createOTPInputController } from "@ui-sdk/react/otp-input";
export type {
  OTPInputController,
  OTPInputPattern,
  OTPInputSlotState,
  OTPInputState,
  OTPInputValueChangeReason,
} from "@ui-sdk/react/otp-input";

export const OTPInput: typeof Part.OTPInput = /* @__PURE__ */ styled(Part.OTPInput, "tn-otp-input");
export const OTPInputGroup: typeof Part.OTPInputGroup = /* @__PURE__ */ styled(
  Part.OTPInputGroup,
  "tn-otp-input-group",
);
export const OTPInputSlot: typeof Part.OTPInputSlot = /* @__PURE__ */ styled(
  Part.OTPInputSlot,
  "tn-otp-input-slot",
);
export const OTPInputSeparator: typeof Part.OTPInputSeparator = /* @__PURE__ */ styled(
  Part.OTPInputSeparator,
  "tn-otp-input-separator",
);
