// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, ref, type App, type Component } from "vue";
import { i18n } from "@/shared/i18n";
import LinkField from "./LinkField.vue";
import NumberField from "./NumberField.vue";
import SelectField from "./SelectField.vue";

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});

function mount(component: Component, field: object, value: unknown) {
  const model = ref(value);
  app = createApp({
    render: () =>
      h(component, {
        name: "main",
        field: { label: "Main", ...field },
        modelValue: model.value,
        "onUpdate:modelValue": (next: unknown) => (model.value = next),
      }),
  }).use(i18n);
  app.mount(document.body.appendChild(document.createElement("div")));
}

/** The names a screen reader finds for each control of a role: from `aria-labelledby`, `aria-label` or its labels. */
function names(role: string) {
  return [...document.querySelectorAll<HTMLElement>(`[role=${role}]`)].map((control) => {
    const by = control.getAttribute("aria-labelledby");
    if (by) return document.getElementById(by)?.textContent?.trim();
    return control.ariaLabel ?? control.closest("label")?.textContent?.trim();
  });
}

it("names each checkbox of a list after its choice, not after the field", () => {
  mount(
    SelectField,
    { type: "select", many: true, appearance: "list", options: ["sms", "email"] },
    ["sms"],
  );
  expect(names("checkbox")).toEqual(["sms", "email"]);
  const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
  expect(new Set(ids).size).toBe(ids.length);
});

it("names the switch of a link after what it does, not after the field", () => {
  mount(LinkField, { type: "link" }, { url: "https://example.com" });
  expect(names("switch")).toEqual(["Open in new tab"]);
});

it("points the label of a number at its input", () => {
  mount(NumberField, { type: "number" }, 3);
  const label = document.querySelector("label")!;
  expect(document.getElementById(label.htmlFor)?.tagName).toBe("INPUT");
});
