import type { ComponentType, JSX, ReactNode } from "react";

type ClassName = string | ((state: any) => string | undefined) | undefined;

/** A plain function type, so a wrong prop gives one short type error. */
export type StyledPart<Props> = (props: Props) => JSX.Element;

/** Puts the kit's class before the caller's, which can be a function of the part's state. */
function joinClassName(own: string, given: ClassName): ClassName {
  if (typeof given === "function") return (state) => joinClassName(own, given(state)) as string;
  return given ? `${own} ${given}` : own;
}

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
 * Gives a UI SDK part the kit's class. Props, events, `render` and `ref` stay the part's own.
 * @param look Props that choose a look. They become `data-*` attributes, which the stylesheet selects by.
 * @param defaults Props that belong to the look but that CSS cannot set, like the gap below a trigger.
 */
export function styled<P extends (props: any) => ReactNode>(
  Part: P,
  className: string,
  look?: readonly [],
  defaults?: Partial<Parameters<P>[0]>,
): P;
export function styled<Props extends object, Look extends object>(
  Part: (props: Props) => ReactNode,
  className: string,
  look: readonly (keyof Look & string)[],
): StyledPart<Props & Look>;
export function styled(
  Part: ComponentType<any>,
  className: string,
  look: readonly string[] = [],
  defaults: object = {},
): unknown {
  function Styled(given: Record<string, unknown>) {
    const props = takeLook({ ...defaults, ...given }, look);
    props.className = joinClassName(className, props.className as ClassName);
    return <Part {...props} />;
  }
  Styled.displayName = Part.displayName ?? Part.name;
  return Styled;
}
