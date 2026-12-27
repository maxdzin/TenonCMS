// @vitest-environment happy-dom
import type { Mount, MountHandle, PageContext, TenonContext } from "tenoncms/admin";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../../../../admin-ui/src/contract/setup.ts";
import type { Stats } from "../types.ts";

const renderers: Record<string, () => Promise<{ mountStats: Mount<PageContext<Stats>> }>> = {
  html: () => import("./html/index.ts"),
  vue: () => import("./vue/index.ts"),
  react: () => import("./react/index.ts"),
};

const stats = (): Stats => ({
  count: 2,
  changes: 0,
  ratings: [0, 1, 0, 0, 1],
  quotes: [
    { id: "a", text: "Less is more.", author: "Mies", rating: "5" },
    { id: "b", text: "<b>Bold</b>", author: "Ann", rating: "2" },
  ],
});

const toast = Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() });
const confirm = vi.fn();
const reload = vi.fn(async () => {});
const fetchMock = vi.fn();
const tenon = { base: "/admin", locale: "en", toast, confirm, reload } as unknown as TenonContext;

let handle: MountHandle<PageContext<Stats>>;
const context = (data = stats()) => ({ data, tenon, params: {}, query: {} }) as never;

beforeEach(() => {
  vi.resetAllMocks();
  fetchMock.mockImplementation(async () => Response.json({}));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  handle?.unmount();
  document.body.innerHTML = "";
});

const said = (el: HTMLElement) => el.textContent!.trim().replace(/\s*\n\s*/g, "");
/** Buttons, links and menu items by what they say, among those the page shows. */
function find(text: string) {
  const all = [...document.querySelectorAll<HTMLElement>("button, a, [role^=menuitem]")];
  const match = (el: HTMLElement) =>
    (el.getAttribute("aria-label") ?? said(el)) === text && !el.closest("[hidden]");
  return all.filter(match).at(-1);
}
const shows = (text: string) => vi.waitFor(() => expect(find(text), text).toBeTruthy());
async function press(text: string) {
  await shows(text);
  find(text)!.click();
}
function type(name: string, value: string) {
  const input = field(name);
  // React listens to the setter of the prototype.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
const field = (name: string) => document.querySelector<HTMLInputElement>(`[name=${name}]`)!;
const requests = () =>
  fetchMock.mock.calls.map(
    ([url, init]) => `${init?.method ?? "GET"} ${new URL(url, "http://x").pathname}`,
  );

describe.each(Object.keys(renderers))("stats page, %s", (renderer) => {
  beforeEach(async () => {
    const { mountStats } = await renderers[renderer]();
    const el = document.body.appendChild(document.createElement("div"));
    handle = mountStats(el, context()) as typeof handle;
    await shows("Add quote");
  });

  it("shows a random quote as a message", async () => {
    fetchMock.mockImplementation(async () => new Response("Less is more."));
    await press("Random Quote (from api)");
    await vi.waitFor(() => expect(toast).toHaveBeenCalledOnce());
    expect(toast.mock.calls[0][1]).toMatchObject({ description: "Less is more." });
  });

  it("deletes a quote only after a yes", async () => {
    confirm.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    await press("Actions for “Less is more.”");
    await press("Delete");
    await vi.waitFor(() => expect(confirm).toHaveBeenCalledOnce());
    expect(confirm.mock.calls[0][0]).toMatchObject({ destructive: true });
    expect(requests()).toEqual([]);

    await press("Actions for “Less is more.”");
    await press("Delete");
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith("Quote deleted"));
    expect(requests()).toEqual(["DELETE /_tenon/collections/quotes/a"]);
    expect(reload).toHaveBeenCalledOnce();
  });

  it("tells agents that a person has to delete", async () => {
    await press("Actions for “Less is more.”");
    await shows("Delete");
    expect(find("Delete")!.closest("[data-agent-confirm]")).not.toBeNull();
    expect(find("Edit")!.closest("[data-agent-confirm]")).toBeNull();
  });

  it("adds a quote with the rating from the menu in the dialog", async () => {
    await press("Add quote");
    await vi.waitFor(() => expect(field("text")).not.toBeNull());
    type("text", "Hi");
    type("author", "Bo");
    await press("No rating");
    await press("★★★★☆");
    await shows("★★★★☆");
    await press("Save");
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith("Quote added"));
    expect(requests()).toEqual(["POST /_tenon/collections/quotes"]);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      text: "Hi",
      author: "Bo",
      rating: "4",
    });
    expect(reload).toHaveBeenCalledOnce();
  });

  it("keeps the dialog and its text when new data arrives and when saving fails", async () => {
    await press("Add quote");
    await vi.waitFor(() => expect(field("text")).not.toBeNull());
    type("text", "Hi");
    handle.update!(context({ ...stats(), count: 3 }));
    await vi.waitFor(() => expect(document.body.textContent).toContain("3 quotes"));
    expect(field("text").value).toBe("Hi");

    fetchMock.mockImplementation(async () =>
      Response.json({ message: "Too short" }, { status: 400 }),
    );
    await press("Save");
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Too short"));
    expect(field("text").value).toBe("Hi");
    expect(reload).not.toHaveBeenCalled();
  });

  it("filters by rating and shows text as text", async () => {
    expect(document.querySelector("b")).toBeNull();
    await press("2★1");
    await vi.waitFor(() => expect(find("Less is more.")).toBeUndefined());
    expect(find("<b>Bold</b>")).toBeTruthy();
    await press("2★1");
    await shows("Less is more.");
  });
});
