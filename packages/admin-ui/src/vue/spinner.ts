import { block, type Block } from "./block";

/** Name what loads with `aria-label`. */
export const Spinner: Block<"span"> = /* @__PURE__ */ block("span", "tn-spinner", [], {
  role: "status",
  "aria-label": "Loading",
});
