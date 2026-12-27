import {
  defineComponent,
  h,
  mergeProps,
  type ComponentPublicInstance,
  type IntrinsicElementAttributes,
  type VNodeChild,
} from "vue";
import { takeLook } from "./styled";

/** One element with a look and no behavior, like a card. In plain HTML, its class on any element does the same. */
export type Block<
  Tag extends keyof IntrinsicElementAttributes,
  Look = {},
> = new () => ComponentPublicInstance & {
  $props: IntrinsicElementAttributes[Tag] & Look;
  $slots: {
    default?: () => VNodeChild;
    /** Renders another element or component instead. Bind `props` to it. */
    render?: (slot: { props: Record<string, unknown> }) => VNodeChild;
  };
};

/**
 * Makes a {@link Block}.
 * @param look Props that choose a look. They become `data-*` attributes, which the stylesheet selects by.
 * @param defaults Attributes that the caller can replace.
 */
export function block<Tag extends keyof IntrinsicElementAttributes, Look extends object = {}>(
  tag: Tag,
  className: string,
  look: readonly (keyof Look & string)[] = [],
  defaults: object = {},
): Block<Tag, Look> {
  return defineComponent({
    inheritAttrs: false,
    setup:
      (_, { attrs, slots }) =>
      () => {
        const props = takeLook(mergeProps({ ...defaults, class: className }, attrs), look);
        return slots.render ? slots.render({ props }) : h(tag, props, slots.default?.());
      },
  }) as never;
}
