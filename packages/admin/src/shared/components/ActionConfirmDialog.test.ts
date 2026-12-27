// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, type App } from "vue";
import { confirm } from "@/shared/confirm";
import { i18n } from "@/shared/i18n";
import ActionConfirmDialog from "./ActionConfirmDialog.vue";

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.replaceChildren();
});

const byTestId = (id: string) => document.querySelector<HTMLElement>(`[data-testid=${id}]`);
const settle = () => new Promise((resolve) => setTimeout(resolve, 40));

/** Asks a question, and returns a function that reads the answer, `undefined` while there is none. */
async function ask(question = { title: "Clear cache" }) {
  if (!app) {
    app = createApp(ActionConfirmDialog).use(i18n);
    app.mount(document.body.appendChild(document.createElement("div")));
  }
  let answer: boolean | undefined;
  void confirm(question).then((yes) => (answer = yes));
  await settle();
  return () => answer;
}

it("answers yes when the button for yes is pressed", async () => {
  const answer = await ask();
  expect(byTestId("confirm-yes")?.textContent).toContain("Continue");

  byTestId("confirm-yes")!.click();
  await settle();
  expect(answer()).toBe(true);
});

it("answers no when the button for no is pressed", async () => {
  const answer = await ask();
  byTestId("confirm-no")!.click();
  await settle();
  expect(answer()).toBe(false);
});

it("answers no when the admin goes away, so nothing waits forever", async () => {
  const answer = await ask();
  app!.unmount();
  app = undefined;
  await settle();
  expect(answer()).toBe(false);
});

it("asks one question after the other", async () => {
  const first = await ask({ title: "First" });
  const second = await ask({ title: "Second" });
  expect(document.body.textContent).toContain("First");
  expect(document.body.textContent).not.toContain("Second");

  byTestId("confirm-yes")!.click();
  await settle();
  await settle();
  expect(document.body.textContent).toContain("Second");
  byTestId("confirm-no")!.click();
  await settle();
  expect([first(), second()]).toEqual([true, false]);
});
