import { useFieldControl } from "@ui-sdk/vue/field";
import {
  defineComponent,
  h,
  vModelSelect,
  withDirectives,
  type SelectHTMLAttributes,
  type VNodeChild,
} from "vue";
import type { NativeSelectLook } from "../look";

export type { NativeSelectLook } from "../look";

/** The element around the select gets these. The rest goes to the select. */
const OUTSIDE = new Set(["class", "style"]);

/**
 * The browser's own select. `v-model` keeps the type of an option's `value`. Its `class` belongs to the element around
 * it, which holds the arrow. In a `Field`, it takes the name and errors of that field.
 */
export const NativeSelect: new () => {
  $props: Omit<SelectHTMLAttributes, "size"> &
    NativeSelectLook & { modelValue?: any; "onUpdate:modelValue"?: (value: any) => void };
  $slots: { default?: () => VNodeChild };
} = /* @__PURE__ */ defineComponent({
  name: "NativeSelect",
  inheritAttrs: false,
  props: { modelValue: { type: null, default: undefined }, size: String },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit, slots }) {
    const field = useFieldControl();
    return () => {
      const entries = Object.entries(attrs).filter(([name]) => name !== "modelModifiers");
      const outside = Object.fromEntries(entries.filter(([name]) => OUTSIDE.has(name)));
      const own = {
        name: field?.name(),
        ...Object.fromEntries(entries.filter(([name]) => !OUTSIDE.has(name))),
        "onUpdate:modelValue": (value: unknown) => emit("update:modelValue", value),
      };
      const select = h("select", field ? field.props(own) : own, slots.default?.());
      const bound =
        props.modelValue === undefined
          ? select
          : withDirectives(select, [[vModelSelect, props.modelValue]]);
      return h(
        "span",
        { ...outside, class: ["tn-native-select", outside.class], "data-size": props.size },
        [bound],
      );
    };
  },
}) as never;
