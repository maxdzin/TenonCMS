import type { PaneMenuLook } from "tenoncms/admin/ui/vue";

export type PaneLayout = NonNullable<PaneMenuLook["layout"]>;

export type PaneSort = { value: string; label: string };
