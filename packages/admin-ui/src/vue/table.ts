import { block, type Block } from "./block";

/** Scrolls a wide table sideways. */
export const TableContainer: Block<"div"> = /* @__PURE__ */ block("div", "tn-table-container");
export const Table: Block<"table"> = /* @__PURE__ */ block("table", "tn-table");
export const TableHeader: Block<"thead"> = /* @__PURE__ */ block("thead", "tn-table-header");
export const TableBody: Block<"tbody"> = /* @__PURE__ */ block("tbody", "tn-table-body");
export const TableFooter: Block<"tfoot"> = /* @__PURE__ */ block("tfoot", "tn-table-footer");
export const TableRow: Block<"tr"> = /* @__PURE__ */ block("tr", "tn-table-row");
export const TableHead: Block<"th"> = /* @__PURE__ */ block("th", "tn-table-head");
export const TableCell: Block<"td"> = /* @__PURE__ */ block("td", "tn-table-cell");
export const TableCaption: Block<"caption"> = /* @__PURE__ */ block("caption", "tn-table-caption");
