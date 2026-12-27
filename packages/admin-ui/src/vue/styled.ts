import { defineComponent, h, mergeProps, type Component } from "vue";

/** Loose on purpose: UI SDK types a generic part, like Tabs, as a constructor only. */
type Part = new (...args: any[]) => { $props: object };

/** A part whose template also accepts the props of `Look`. */
export type StyledPart<P extends Part, Look> = Pick<P, keyof P> & {
  new (...args: any[]): InstanceType<P> & { $props: Look };
};

/** Turns the props that choose a look into `data-*` attributes. Changes `props`. */
export function takeLook(
  props: Record<string, unknown>,
  look: readonly string[],
): Record<string, unknown> {
  for (const name of look) {
    if (props[name] !== undefined) props[`data-${name}`] = props[name];
    delete props[name];
  }
  return props;
}

/**
 * Gives a UI SDK part the kit's class. Props, events, slots and the element behind a ref stay the part's own.
 * @param look Props that choose a look. They become `data-*` attributes, which the stylesheet selects by.
 * @param defaults Props that belong to the look but that CSS cannot set, like the gap below a trigger.
 */
export function styled<P extends Part>(
  part: P,
  className: string,
  look?: readonly [],
  defaults?: Partial<InstanceType<P>["$props"]>,
): P;
export function styled<Look extends object, P extends Part = Part>(
  part: P,
  className: string,
  look: readonly (keyof Look & string)[],
): StyledPart<P, Look>;
export function styled(
  part: Part,
  className: string,
  look: readonly string[] = [],
  defaults: object = {},
): unknown {
  const component = part as unknown as Component;
  return defineComponent({
    name: component.name,
    inheritAttrs: false,
    setup:
      (_, { attrs, slots }) =>
      () => {
        const props = mergeProps({ ...defaults, class: className }, attrs);
        return h(component, takeLook(props, look), slots);
      },
  });
}
