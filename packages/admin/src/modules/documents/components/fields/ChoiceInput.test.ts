// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, ref, type App, type Component } from "vue";
import { i18n } from "@/shared/i18n";
import SelectField from "./SelectField.vue";

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});

it("adds the first match when Enter is pressed after typing", async () => {
  const model = ref<unknown>(["news"]);
  app = createApp({
    render: () =>
      h(SelectField as Component, {
        name: "tags",
        field: { type: "select", label: "Tags", many: true, options: ["news", "guide", "release"] },
        modelValue: model.value,
        "onUpdate:modelValue": (next: unknown) => (model.value = next),
      }),
  }).use(i18n);
  app.mount(document.body.appendChild(document.createElement("div")));
  const input = document.querySelector<HTMLInputElement>("input[role=combobox]")!;

  input.focus();
  input.click();
  input.value = "rel";
  input.dispatchEvent(new InputEvent("input", { bubbles: true, data: "rel" }));
  await vi.waitFor(() => expect(input.getAttribute("aria-activedescendant")).toBeTruthy());
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
  );

  await vi.waitFor(() => expect(model.value).toEqual(["news", "release"]));
});
