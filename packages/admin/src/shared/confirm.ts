import { createConfirm } from "tenoncms/admin/ui/vue";
import type { ConfirmQuestion } from "../../../core/src/admin/index.d.ts";

/**
 * Asks in `ActionConfirmDialog` and resolves to `true` for a yes. Questions asked meanwhile wait for their turn.
 * Extensions get it as `ctx.tenon.confirm`.
 */
export const confirm = createConfirm<ConfirmQuestion>();
