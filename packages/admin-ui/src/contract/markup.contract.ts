import { describe, expect, it } from "vitest";
import { part, type Adapter } from "./adapter";
import { byRole, harness, named } from "./harness";

/** What the parts without behavior MUST render the same. Not for elements: there, the classes do it. */
export function markupContract(name: string, adapter: Adapter): void {
  describe(`Markup in ${name}`, () => {
    const { render } = harness(adapter);

    it("marks the chosen row of a pane menu and carries the layout", async () => {
      const menu = (layout?: string) =>
        part(
          "PaneMenu",
          { "aria-label": "Posts", ...(layout && { layout }) },
          part("PaneMenuLabel", {}, "Today"),
          part("PaneMenuItem", { active: true }, "First"),
          part("PaneMenuItem", {}, "Second"),
        );
      await render(menu("compact"));

      const nav = document.querySelector<HTMLElement>(".tn-pane-menu")!;
      const rows = [...nav.querySelectorAll<HTMLButtonElement>(".tn-pane-menu-item")];
      expect(nav.dataset.layout).toBe("compact");
      expect(nav.hasAttribute("layout")).toBe(false);
      expect(rows.map((row) => row.type)).toEqual(["button", "button"]);
      expect(rows.map((row) => row.dataset.active)).toEqual(["true", undefined]);
    });

    it("scrolls content in a labelled area and keeps the kit's classes", async () => {
      await render(
        part(
          "ScrollArea",
          {},
          part(
            "ScrollAreaViewport",
            { role: "region", "aria-label": "Log" },
            part("ScrollAreaContent", {}, "Many lines"),
          ),
          part("ScrollAreaScrollbar", { orientation: "vertical" }, part("ScrollAreaThumb")),
        ),
      );
      const viewport = named("region", "Log");
      expect(byRole("region")).toEqual([viewport]);
      expect(viewport.classList).toContain("tn-scroll-area-viewport");
      expect(viewport.closest(".tn-scroll-area")).not.toBeNull();
      expect(viewport.textContent).toBe("Many lines");
    });
  });
}
