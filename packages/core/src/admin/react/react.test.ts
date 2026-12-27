// @vitest-environment happy-dom
import { act, createElement } from "react";
import { expect, it, vi } from "vitest";
import type { MountHandle } from "../index";
import { renderReact, useTenon } from "./react.ts";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const Show = ({ data }: { data?: unknown }) => createElement("p", null, JSON.stringify(data));

it("passes data as a prop, updates it and cleans up", async () => {
  const el = document.createElement("div");
  const handle = renderReact(Show)(el, { data: { n: 1 } });
  if (typeof handle === "function") throw new Error("expected handle");
  await act(async () => {});
  expect(el.textContent).toBe('{"n":1}');
  await act(async () => handle.update!({ data: { n: 2 } }));
  expect(el.textContent).toBe('{"n":2}');
  await act(async () => handle.unmount());
  expect(el.textContent).toBe("");
});

it("gives nested components the tenon of the context, and keeps its language current", async () => {
  const toast = vi.fn();
  const Nested = () => {
    const tenon = useTenon();
    return createElement("button", { onClick: () => tenon.toast("Saved") }, tenon.locale);
  };
  const el = document.body.appendChild(document.createElement("div"));
  const mount = renderReact<object>(() => createElement("div", null, createElement(Nested)));
  let handle!: MountHandle<object>;
  await act(async () => {
    handle = mount(el, { tenon: { locale: "en", toast } }) as MountHandle<object>;
  });
  expect(el.textContent).toBe("en");
  el.querySelector("button")!.click();
  expect(toast).toHaveBeenCalledWith("Saved");

  await act(async () => handle.update!({ tenon: { locale: "de", toast } }));
  expect(el.textContent).toBe("de");
  await act(async () => handle.unmount());
  el.remove();
});
