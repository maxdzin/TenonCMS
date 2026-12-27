import { useFieldControl } from "@ui-sdk/react/field";
import type { ComponentProps, JSX } from "react";
import type { NativeSelectLook } from "../look";

export type { NativeSelectLook } from "../look";

export type NativeSelectProps = Omit<ComponentProps<"select">, "size"> & NativeSelectLook;

/**
 * The browser's own select. Its `className` belongs to the element around it, which holds the arrow. In a `Field`, it
 * takes the name and errors of that field.
 */
export function NativeSelect({
  className,
  style,
  size,
  ...select
}: NativeSelectProps): JSX.Element {
  const field = useFieldControl();
  const own = { name: field?.name, ...select };
  return (
    <span
      className={className ? `tn-native-select ${className}` : "tn-native-select"}
      style={style}
      data-size={size}
    >
      <select {...(field ? field.props(own) : own)} />
    </span>
  );
}
