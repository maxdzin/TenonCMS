import { createAgent } from "@ui-sdk/vue/agent";
import { createApp, h, nextTick, ref, type VNode } from "vue";
import { buttonContract } from "../contract/button.contract";
import { Button } from "./button";

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve));
  await nextTick();
};

async function mount(el: HTMLElement, render: () => VNode) {
  const app = createApp({ render });
  app.mount(el);
  await settle();
  return () => app.unmount();
}

buttonContract("Vue", {
  createAgent,
  settle,
  render: (el, { label, className, href, ...props }) =>
    mount(el, () =>
      h(
        Button,
        { ...props, class: className },
        href
          ? { render: ({ props }: { props: object }) => h("a", { ...props, href }, label) }
          : { default: () => label },
      ),
    ),
  async refElement(el) {
    const button = ref<InstanceType<typeof Button>>();
    await mount(el, () => h(Button, { ref: button }, () => "Save"));
    return button.value?.$el;
  },
});
