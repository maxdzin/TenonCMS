import {
  cloneElement,
  createElement,
  type ComponentProps,
  type JSX,
  type ReactElement,
} from "react";
import { takeLook } from "./styled";

/** One element with a look and no behavior, like a card. In plain HTML, its class on any element does the same. */
export type Block<Tag extends keyof JSX.IntrinsicElements, Look = {}> = (
  props: ComponentProps<Tag> & {
    /** Renders this element instead, with the props and children of the block. */
    render?: ReactElement;
  } & Look,
) => JSX.Element;

/**
 * Makes a {@link Block}.
 * @param look Props that choose a look. They become `data-*` attributes, which the stylesheet selects by.
 * @param defaults Attributes that the caller can replace.
 */
export function block<Tag extends keyof JSX.IntrinsicElements, Look extends object = {}>(
  tag: Tag,
  className: string,
  look: readonly (keyof Look & string)[] = [],
  defaults: object = {},
): Block<Tag, Look> {
  return function BlockElement({ render, ...given }: Record<string, any>) {
    const props = takeLook({ ...defaults, ...given }, look);
    const own = render?.props as { className?: string } | undefined;
    props.className = [className, given.className, own?.className].filter(Boolean).join(" ");
    return render
      ? cloneElement(render, { ...props, ...own, className: props.className })
      : createElement(tag, props);
  } as Block<Tag, Look>;
}
