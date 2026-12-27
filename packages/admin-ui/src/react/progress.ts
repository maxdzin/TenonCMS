import * as Part from "@ui-sdk/react/progress";
import { styled } from "./styled";

export type { ProgressState, ProgressStatus, ProgressValueState } from "@ui-sdk/react/progress";

export const Progress: typeof Part.Progress = /* @__PURE__ */ styled(Part.Progress, "tn-progress");
export const ProgressTrack: typeof Part.ProgressTrack = /* @__PURE__ */ styled(
  Part.ProgressTrack,
  "tn-progress-track",
);
export const ProgressIndicator: typeof Part.ProgressIndicator = /* @__PURE__ */ styled(
  Part.ProgressIndicator,
  "tn-progress-indicator",
);
export const ProgressLabel: typeof Part.ProgressLabel = /* @__PURE__ */ styled(
  Part.ProgressLabel,
  "tn-progress-label",
);
export const ProgressValue: typeof Part.ProgressValue = /* @__PURE__ */ styled(
  Part.ProgressValue,
  "tn-progress-value",
);
