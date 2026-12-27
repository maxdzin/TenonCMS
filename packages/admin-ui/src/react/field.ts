import * as Part from "@ui-sdk/react/field";
import type { ComponentProps } from "react";
import { FIELD_LEGEND_LOOK, FIELD_LOOK, type FieldLegendLook, type FieldLook } from "../look";
import { styled, type StyledPart } from "./styled";
import { block, type Block } from "./block";

export { FieldControl, useFieldControl } from "@ui-sdk/react/field";
export type {
  FieldDescriptionState,
  FieldErrorState,
  FieldSetState,
  FieldState,
  ValidityKey,
} from "@ui-sdk/react/field";
export type { FieldLegendLook, FieldLook } from "../look";

type FieldPartProps = ComponentProps<typeof Part.Field>;
export type FieldProps = FieldPartProps & FieldLook;
export const Field: StyledPart<FieldProps> = /* @__PURE__ */ styled<FieldPartProps, FieldLook>(
  Part.Field,
  "tn-field",
  FIELD_LOOK,
);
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
type FieldLegendPartProps = ComponentProps<typeof Part.FieldLegend>;
export type FieldLegendProps = FieldLegendPartProps & FieldLegendLook;
export const FieldLegend: StyledPart<FieldLegendProps> = /* @__PURE__ */ styled<
  FieldLegendPartProps,
  FieldLegendLook
>(Part.FieldLegend, "tn-field-legend", FIELD_LEGEND_LOOK);
export const FieldContent: Block<"div"> = /* @__PURE__ */ block("div", "tn-field-content");
/** Looks like a `FieldLabel`, for a field without one control to point at. */
export const FieldTitle: Block<"div"> = /* @__PURE__ */ block("div", "tn-field-title");
/** A line between fields, with its content in the middle. */
export const FieldSeparator: Block<"div"> = /* @__PURE__ */ block("div", "tn-field-separator");
