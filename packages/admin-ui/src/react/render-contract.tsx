import { createAgent } from "@ui-sdk/react/agent";
import * as React from "react";
import { createElement, Fragment, type ComponentType, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { Adapter, PartNode } from "../contract/adapter";
import * as kit from "./index";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// Production React has no `act`. The browser checks in `dev/admin-ui-sdk` use it.
const act: typeof React.act =
  React.act ?? ((callback: () => unknown) => Promise.resolve(callback()));

const parts = kit as unknown as Record<string, ComponentType<any>>;

function toElement({ part, props: { render, ...props }, children }: PartNode): ReactNode {
  const element = render as PartNode | undefined;
  const content = () =>
    children.map((child) => (typeof child === "string" ? child : toElement(child)));
  const given = element ? { ...props, render: createElement(element.part, element.props) } : props;
  if (part === "Modal") {
    const { trigger, footer, ...rest } = given as PartNode["props"];
    const slots = { trigger: trigger?.map(toElement), footer: footer?.map(toElement) };
    return createElement(parts[part], { ...rest, ...slots }, ...content());
  }
  // A region renders its content once for each toast.
  if (part === "ToastRegion")
    return createElement(parts[part], {
      ...given,
      children: () => createElement(Fragment, null, ...content()),
    });
  return createElement(parts[part] ?? part, given, ...content());
}

export function reactAdapter(render: (tree: PartNode) => ReactNode, agent = createAgent): Adapter {
  return {
    createAgent: agent,
    settle: () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 40))),
    async render(el, tree) {
      const root = createRoot(el);
      const show = (next: PartNode) =>
        act(async () => root.render(<Fragment>{render(next)}</Fragment>));
      await show(tree);
      return { update: show, unmount: () => act(() => root.unmount()) };
    },
  };
}

export const react: Adapter = reactAdapter(toElement);
