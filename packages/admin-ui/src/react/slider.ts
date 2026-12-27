import * as Part from "@ui-sdk/react/slider";
import { styled } from "./styled";

export { createSliderController } from "@ui-sdk/react/slider";
export type {
  NumberFormat,
  SliderController,
  SliderState,
  SliderThumbState,
  SliderValueChangeDetails,
  SliderValueChangeReason,
  SliderValueCommitDetails,
  SliderValueState,
} from "@ui-sdk/react/slider";

export const Slider: typeof Part.Slider = /* @__PURE__ */ styled(Part.Slider, "tn-slider", [], {
  thumbAlignment: "edge",
});
export const SliderControl: typeof Part.SliderControl = /* @__PURE__ */ styled(
  Part.SliderControl,
  "tn-slider-control",
);
export const SliderTrack: typeof Part.SliderTrack = /* @__PURE__ */ styled(
  Part.SliderTrack,
  "tn-slider-track",
);
export const SliderIndicator: typeof Part.SliderIndicator = /* @__PURE__ */ styled(
  Part.SliderIndicator,
  "tn-slider-indicator",
);
export const SliderThumb: typeof Part.SliderThumb = /* @__PURE__ */ styled(
  Part.SliderThumb,
  "tn-slider-thumb",
);
export const SliderValue: typeof Part.SliderValue = /* @__PURE__ */ styled(
  Part.SliderValue,
  "tn-slider-value",
);
