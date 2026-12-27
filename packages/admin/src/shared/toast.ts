import { createToaster } from "tenoncms/admin/ui/vue";

/** Short messages at the top of the page, shown by `Toaster`. Extensions get it as `ctx.tenon.toast`. */
export const toast = createToaster<string>({ duration: 4000 });

/** Cards at the bottom right that stay until they are dismissed. Each one is a component in `data`, see {@link Card}. */
export const cards = createToaster<string>({ duration: Infinity });

/** What a card shows. `component` SHOULD be raw, so that Vue does not observe it. */
export type Card = { component: unknown; props: Record<string, unknown> };
