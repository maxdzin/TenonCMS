import { createAgent } from "@ui-sdk/react/agent";
import { act, createRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { buttonContract } from "../contract/button.contract";
import { Button } from "./button";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve)));

async function mount(el: HTMLElement, node: ReactNode) {
  const root = createRoot(el);
  await act(async () => root.render(node));
  return () => act(() => root.unmount());
}

buttonContract("React", {
  createAgent,
  settle,
  render: (el, { label, href, ...props }) =>
    mount(
      el,
      <Button {...props} render={href ? <a href={href} /> : undefined}>
        {label}
      </Button>,
    ),
  async refElement(el) {
    const button = createRef<HTMLButtonElement>();
    await mount(el, <Button ref={button}>Save</Button>);
    return button.current;
  },
});
