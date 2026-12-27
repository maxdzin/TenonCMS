// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, ref, type App } from "vue";
import { i18n } from "@/shared/i18n";
import BooleanField from "./BooleanField.vue";

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});

function render(initial: boolean | undefined, field = {}) {
  const model = ref(initial);
  const root = document.body.appendChild(document.createElement("div"));
  app = createApp({
    render: () =>
      h(BooleanField, {
        name: "featured",
        field: { type: "boolean", label: "Featured", appearance: "switch", ...field },
        modelValue: model.value,
        "onUpdate:modelValue": (value: boolean) => (model.value = value),
      } as never),
  }).use(i18n);
  app.mount(root);
  const label = root.querySelector("label")!;
  const control = document.getElementById(label.htmlFor)!;
  return { model, label, control };
}

const isOn = (control: HTMLElement) => control.getAttribute("aria-checked") === "true";

it("turns the switch of a new document on and off", async () => {
  const { model, control } = render(undefined);
  expect(control.getAttribute("role")).toBe("switch");
  expect(isOn(control)).toBe(false);

  control.click();
  await nextTick();
  expect(model.value).toBe(true);
  expect(isOn(control)).toBe(true);

  control.click();
  await nextTick();
  expect(model.value).toBe(false);
  expect(isOn(control)).toBe(false);
});

it("follows a value that changes from outside", async () => {
  const { model, control } = render(true);
  expect(isOn(control)).toBe(true);

  model.value = undefined;
  await nextTick();
  expect(isOn(control)).toBe(false);
});

it("keeps the value of a read-only switch", async () => {
  const { model, control } = render(false, { readOnly: true });
  control.click();
  await nextTick();
  expect(model.value).toBe(false);
  expect(isOn(control)).toBe(false);
});
