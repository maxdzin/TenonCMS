import * as Part from "@ui-sdk/vue/field";
import { FIELD_LEGEND_LOOK, FIELD_LOOK, type FieldLegendLook, type FieldLook } from "../look";
import { styled, type StyledPart } from "./styled";
import { block, type Block } from "./block";

export { FieldControl, useFieldControl } from "@ui-sdk/vue/field";
export type {
  FieldDescriptionState,
  FieldErrorState,
  FieldSetState,
  FieldState,
  ValidityKey,
} from "@ui-sdk/vue/field";
export type { FieldLegendLook, FieldLook } from "../look";

export const Field: StyledPart<typeof Part.Field, FieldLook> = /* @__PURE__ */ styled<
  FieldLook,
  typeof Part.Field
>(Part.Field, "tn-field", FIELD_LOOK);
export const FieldLabel: typeof Part.FieldLabel = /* @__PURE__ */ styled(
  Part.FieldLabel,
  "tn-field-label",
);
export const FieldDescription: typeof Part.FieldDescription = /* @__PURE__ */ styled(
  Part.FieldDescription,
  "tn-field-description",
);
export const FieldError: typeof Part.FieldError = /* @__PURE__ */ styled(
  Part.FieldError,
  "tn-field-error",
);
export const FieldGroup: typeof Part.FieldGroup = /* @__PURE__ */ styled(
  Part.FieldGroup,
  "tn-field-group",
);
export const FieldSet: typeof Part.FieldSet = /* @__PURE__ */ styled(Part.FieldSet, "tn-field-set");
export const FieldLegend: StyledPart<typeof Part.FieldLegend, FieldLegendLook> =
  /* @__PURE__ */ styled<FieldLegendLook, typeof Part.FieldLegend>(
    Part.FieldLegend,
    "tn-field-legend",
    FIELD_LEGEND_LOOK,
  );
export const FieldContent: Block<"div"> = /* @__PURE__ */ block("div", "tn-field-content");
/** Looks like a `FieldLabel`, for a field without one control to point at. */
export const FieldTitle: Block<"div"> = /* @__PURE__ */ block("div", "tn-field-title");
/** A line between fields, with its content in the middle. */
export const FieldSeparator: Block<"div"> = /* @__PURE__ */ block("div", "tn-field-separator");
