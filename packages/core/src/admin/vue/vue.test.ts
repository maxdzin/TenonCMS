// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { createApp, defineComponent, h, nextTick } from "vue";
import type { MountHandle } from "../index";
import { renderVue, useTenon } from "./vue.ts";

const Show = defineComponent({
  props: { data: { type: null, default: undefined }, value: { type: null, default: undefined } },
  setup: (props) => () => h("p", `${JSON.stringify(props.data)}|${props.value}`),
});

it("passes data as a prop, updates it and cleans up", async () => {
  const el = document.createElement("div");
  const handle = renderVue(Show)(el, { data: { n: 1 }, value: "a" });
  if (typeof handle === "function") throw new Error("expected handle");
  await nextTick();
  expect(el.textContent).toBe('{"n":1}|a');
  handle.update!({ data: { n: 2 }, value: "a" });
  await nextTick();
  expect(el.textContent).toBe('{"n":2}|a');
  handle.unmount();
  expect(el.textContent).toBe("");
});

it("gives nested components the tenon of the context, and keeps its language current", async () => {
  const toast = vi.fn();
  const Nested = defineComponent(() => {
    const tenon = useTenon();
    return () => h("button", { onClick: () => tenon.toast("Saved") }, tenon.locale);
  });
  const el = document.createElement("div");
  const mount = renderVue<object>(defineComponent({ render: () => h("div", h(Nested)) }));
  const handle = mount(el, { tenon: { locale: "en", toast } }) as MountHandle<object>;
  await nextTick();
  expect(el.textContent).toBe("en");
  el.querySelector("button")!.click();
  expect(toast).toHaveBeenCalledWith("Saved");

  handle.update!({ tenon: { locale: "de", toast } });
  await nextTick();
  expect(el.textContent).toBe("de");
  handle.unmount();
});

it("explains useTenon outside of renderVue", () => {
  const app = createApp(defineComponent(() => (useTenon(), () => null)));
  app.config.warnHandler = () => {};
  expect(() => app.mount(document.createElement("div"))).toThrow("renderVue()");
});
