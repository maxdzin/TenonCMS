import { otpInput } from "@ui-sdk/core/otp-input";
import type { UiOTPInputElement } from "@ui-sdk/web/otp-input";
import "@ui-sdk/web/otp-input";
import { giveClasses } from "./classes";

giveClasses(otpInput, "otp-input", { group: "tn-otp-input-group" });

export { createOTPInputController } from "@ui-sdk/core/otp-input";
export type { OTPInputController } from "@ui-sdk/core/otp-input";
export type {
  OTPInputEvents,
  UiOTPInputElement as TenonOTPInputElement,
} from "@ui-sdk/web/otp-input";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-otp-input": UiOTPInputElement;
  }
}
