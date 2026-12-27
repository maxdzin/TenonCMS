import * as Part from "@ui-sdk/react/combobox";
import { styled } from "./styled";

export {
  createComboboxController,
  Combobox,
  ComboboxChipsOverflow,
  ComboboxClear,
  ComboboxGroup,
  ComboboxItemIcon,
  ComboboxItems,
  ComboboxItemText,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxValueIcon,
} from "@ui-sdk/react/combobox";
export type {
  ComboboxArrowState,
  ComboboxChipState,
  ComboboxChipsOverflowState,
  ComboboxClearState,
  ComboboxContentState,
  ComboboxController,
  ComboboxCreateState,
  ComboboxDismissReason,
  ComboboxEmptyState,
  ComboboxInputState,
  ComboboxItemIconState,
  ComboboxItemIndicatorState,
  ComboboxItemState,
  ComboboxItemTextState,
  ComboboxOpenChangeReason,
  ComboboxQueryChangeReason,
  ComboboxSelectAllState,
  ComboboxStatusState,
  ComboboxTriggerState,
  ComboboxValueChangeReason,
  ComboboxValueState,
} from "@ui-sdk/react/combobox";

export const ComboboxInput: typeof Part.ComboboxInput = /* @__PURE__ */ styled(
  Part.ComboboxInput,
  "tn-input",
);
export const ComboboxLabel: typeof Part.ComboboxLabel = /* @__PURE__ */ styled(
  Part.ComboboxLabel,
  "tn-field-label",
);
export const ComboboxContent: typeof Part.ComboboxContent = /* @__PURE__ */ styled(
  Part.ComboboxContent,
  "tn-combobox-content",
  [],
  { sideOffset: 4 },
);
export const ComboboxList: typeof Part.ComboboxList = /* @__PURE__ */ styled(
  Part.ComboboxList,
  "tn-combobox-list",
);
export const ComboboxItem: typeof Part.ComboboxItem = /* @__PURE__ */ styled(
  Part.ComboboxItem,
  "tn-combobox-item",
);
export const ComboboxItemIndicator: typeof Part.ComboboxItemIndicator = /* @__PURE__ */ styled(
  Part.ComboboxItemIndicator,
  "tn-combobox-item-indicator",
);
export const ComboboxCreate: typeof Part.ComboboxCreate = /* @__PURE__ */ styled(
  Part.ComboboxCreate,
  "tn-combobox-item",
);
export const ComboboxSelectAll: typeof Part.ComboboxSelectAll = /* @__PURE__ */ styled(
  Part.ComboboxSelectAll,
  "tn-combobox-item",
);
export const ComboboxGroupLabel: typeof Part.ComboboxGroupLabel = /* @__PURE__ */ styled(
  Part.ComboboxGroupLabel,
  "tn-combobox-group-label",
);
export const ComboboxSeparator: typeof Part.ComboboxSeparator = /* @__PURE__ */ styled(
  Part.ComboboxSeparator,
  "tn-combobox-separator",
);
export const ComboboxEmpty: typeof Part.ComboboxEmpty = /* @__PURE__ */ styled(
  Part.ComboboxEmpty,
  "tn-combobox-empty",
);
export const ComboboxStatus: typeof Part.ComboboxStatus = /* @__PURE__ */ styled(
  Part.ComboboxStatus,
  "tn-combobox-status",
);
export const ComboboxChips: typeof Part.ComboboxChips = /* @__PURE__ */ styled(
  Part.ComboboxChips,
  "tn-combobox-chips",
);
export const ComboboxChip: typeof Part.ComboboxChip = /* @__PURE__ */ styled(
  Part.ComboboxChip,
  "tn-combobox-chip",
);
export const ComboboxChipRemove: typeof Part.ComboboxChipRemove = /* @__PURE__ */ styled(
  Part.ComboboxChipRemove,
  "tn-combobox-chip-remove",
);
