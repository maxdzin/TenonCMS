import { createAgent } from "@ui-sdk/vue/agent";
import { createApp, h, nextTick, shallowRef, type Component, type VNode } from "vue";
import type { Adapter, PartNode } from "../contract/adapter";
import * as kit from "./index";

const parts = kit as unknown as Record<string, Component>;

function toVNode({ part, props: { className, render, ...props }, children }: PartNode): VNode {
  const content = () =>
    children.map((child) => (typeof child === "string" ? child : toVNode(child)));
  const given = className ? { ...props, class: className } : props;
  if (!(part in parts)) return h(part, given, content());

  if (part === "Modal") return modal(given, content);
  const element = render as PartNode | undefined;
  if (!element) return h(parts[part], given, children.length ? { default: content } : undefined);
  return h(parts[part], given, {
    render: (slot: { props: object }) =>
      h(element.part, { ...slot.props, ...element.props }, content()),
  });
}

function modal({ trigger, footer, ...props }: PartNode["props"], content: () => unknown): VNode {
  const slots: Record<string, unknown> = { default: content };
  if (trigger) slots.trigger = () => trigger.map(toVNode);
  if (footer) slots.footer = () => footer.map(toVNode);
  return h(parts.Modal, props, slots);
}

export function vueAdapter(render: (tree: PartNode) => VNode, agent = createAgent): Adapter {
  return {
    createAgent: agent,
    async settle() {
      await new Promise((resolve) => setTimeout(resolve, 40));
      await nextTick();
    },
    async render(el, tree) {
      const current = shallowRef(tree);
      const app = createApp({ render: () => render(current.value) });
      app.mount(el);
      return {
        async update(next) {
          current.value = next;
          await nextTick();
        },
        unmount: () => app.unmount(),
      };
    },
  };
}

export const vue: Adapter = vueAdapter(toVNode);
