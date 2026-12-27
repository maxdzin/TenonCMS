import type { createAgent } from "@ui-sdk/core/agent";

/**
 * A tree of parts in no framework's words, which each adapter renders its own way.
 * Props are named as in React (`defaultValue`, `onOpenChange`).
 */
export interface PartNode {
  /** The exported name of a part, like `DialogTitle`, or a lowercase tag. */
  part: string;
  props: Record<string, any>;
  children: (PartNode | string)[];
}

export function part(
  name: string,
  props: Record<string, any> = {},
  ...children: (PartNode | string)[]
): PartNode {
  return { part: name, props, children };
}

export interface View {
  /** Renders another tree in place, as an owner does when its state changes. */
  update(tree: PartNode): Promise<void>;
  unmount(): void;
}

export interface Adapter {
  render(el: HTMLElement, tree: PartNode): Promise<View>;
  /** Resolves after pending updates, timers and two frames, like focus moving into a menu. */
  settle(): Promise<void>;
  createAgent: typeof createAgent;
  /** Whether parts like `Input` wrap a native element that the author writes. */
  wrapsNative?: boolean;
}
