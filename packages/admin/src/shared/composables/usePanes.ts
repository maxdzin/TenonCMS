import { onScopeDispose, type Ref } from "vue";
import { useRouter } from "vue-router";
import { providePanes as provideRow } from "tenoncms/admin/ui/vue";

/**
 * Makes `row` the kit's row of panes. A navigation opens the last pane again, also one to the current route, which
 * changes nothing else.
 */
export function providePanes(row: Ref<HTMLElement | undefined>): void {
  const { showLast } = provideRow(row);
  onScopeDispose(useRouter().afterEach(showLast));
}
