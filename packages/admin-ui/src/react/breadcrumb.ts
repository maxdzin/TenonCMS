import { block, type Block } from "./block";

export const Breadcrumb: Block<"nav"> = /* @__PURE__ */ block("nav", "tn-breadcrumb", [], {
  "aria-label": "Breadcrumb",
});
export const BreadcrumbList: Block<"ol"> = /* @__PURE__ */ block("ol", "tn-breadcrumb-list");
export const BreadcrumbItem: Block<"li"> = /* @__PURE__ */ block("li", "tn-breadcrumb-item");
export const BreadcrumbLink: Block<"a"> = /* @__PURE__ */ block("a", "tn-breadcrumb-link");
export const BreadcrumbPage: Block<"span"> = /* @__PURE__ */ block(
  "span",
  "tn-breadcrumb-page",
  [],
  { "aria-current": "page" },
);
export const BreadcrumbSeparator: Block<"li"> = /* @__PURE__ */ block(
  "li",
  "tn-breadcrumb-separator",
  [],
  { role: "presentation", "aria-hidden": "true" },
);
