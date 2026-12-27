import { slider } from "@ui-sdk/core/slider";
import type { UiSliderElement } from "@ui-sdk/web/slider";
import "@ui-sdk/web/slider";
import { giveClasses } from "./classes";

giveClasses(slider, "slider");

export { createSliderController } from "@ui-sdk/core/slider";
export type { SliderController } from "@ui-sdk/core/slider";
export type { SliderEvents, UiSliderElement as TenonSliderElement } from "@ui-sdk/web/slider";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-slider": UiSliderElement;
  }
}
