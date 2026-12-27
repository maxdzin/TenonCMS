import { input, inputGroup, textarea } from "@ui-sdk/core/input";
import type { UiInputElement } from "@ui-sdk/web/input";
import type { UiTextareaElement } from "@ui-sdk/web/textarea";
import "@ui-sdk/web/input";
import "@ui-sdk/web/textarea";
import { giveClasses } from "./classes";

giveClasses(input, "input");
giveClasses(inputGroup, "input", { group: "tn-input-group" });
giveClasses(textarea, "textarea");

export { createInputController } from "@ui-sdk/core/input";
export type { InputController } from "@ui-sdk/core/input";
export type { InputEvents, UiInputElement as TenonInputElement } from "@ui-sdk/web/input";
export type { UiTextareaElement as TenonTextareaElement } from "@ui-sdk/web/textarea";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-input": UiInputElement;
    "tenon-textarea": UiTextareaElement;
  }
}
