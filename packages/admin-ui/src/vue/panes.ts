import {
  computed,
  type ComputedRef,
  effectScope,
  inject,
  type InjectionKey,
  onBeforeUnmount,
  provide,
  reactive,
  ref,
  type Ref,
  toRef,
  watch,
} from "vue";

/** Width of a collapsed pane in px. */
export const COLLAPSED = 44;
/** Below this row width the panes stack: one shows at a time, with a back button. */
const STACK = 640;

interface Entry {
  el: HTMLElement | undefined;
  min: number;
  max: number;
  /** The current width. A resize keeps it between `min` and `max`. A `grow` pane never resizes. */
  width: number;
  /** True when a person collapsed the pane, false when they expanded it, null to follow the space. */
  manual: boolean | null;
  collapsible: boolean;
}

interface Panes {
  entries: Set<Entry>;
  /** The panes from left to right. */
  list: ComputedRef<Entry[]>;
  collapsed: ComputedRef<Set<Entry>>;
  stacked: ComputedRef<boolean>;
  /** The index of the pane shown in the stacked layout; `null` is the last one. */
  active: Ref<number | null>;
  expanded: Ref<Entry | null>;
  /** The width of the row in px. */
  width: Ref<number>;
}

export interface PaneExpansion {
  expanded: ComputedRef<boolean>;
  toggleExpand(): void;
  /** Only one pane shows, so expanding one changes nothing. */
  stacked: ComputedRef<boolean>;
}

const PANES: InjectionKey<Panes> = Symbol("panes");
const EXPANSION: InjectionKey<PaneExpansion> = Symbol("pane-expansion");
const ELEMENT: InjectionKey<Ref<HTMLElement | undefined>> = Symbol("pane-element");

const byPosition = (a: Entry, b: Entry) =>
  a.el!.compareDocumentPosition(b.el!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

/** Follows the width of an element that MAY come later. */
function useWidth(el: Ref<HTMLElement | undefined>): Ref<number> {
  const width = ref(Infinity);
  watch(
    el,
    (element, _, onCleanup) => {
      if (!element) return;
      const observer = new ResizeObserver(([entry]) => (width.value = entry!.contentRect.width));
      observer.observe(element);
      onCleanup(() => observer.disconnect());
    },
    { immediate: true, flush: "post" },
  );
  return width;
}

/**
 * Makes `row` a row of panes: call it in the component that renders the row. When the panes do not fit, the leftmost
 * ones collapse first. The rightmost pane and panes that a person expanded stay open. One pane always stays open: a
 * collapse that would close the last open pane is kept but not applied. On a narrow row the panes stack instead: only
 * one shows, the last one until the person goes back.
 * @returns `showLast()` opens the last pane again and ends an expansion. Call it after a navigation.
 */
export function providePanes(row: Ref<HTMLElement | undefined>): { showLast(): void } {
  const entries = reactive(new Set<Entry>()) as Set<Entry>;
  const width = useWidth(row);

  const list = computed(() => [...entries].filter((e) => e.el).sort(byPosition));
  const stacked = computed(() => width.value < STACK);
  const active = ref<number | null>(null);
  const expanded = ref<Entry | null>(null);
  // A pane that opens or closes shows the last one again.
  watch(list, () => (active.value = null));

  const collapsed = computed(() => {
    if (stacked.value) return new Set<Entry>();

    const all = list.value;
    const out = new Set(all.filter((e) => e.collapsible && e.manual));
    let total = all.reduce((sum, e) => sum + (out.has(e) ? COLLAPSED : e.width), 0);

    for (const e of all.slice(0, -1)) {
      if (total <= width.value) break;
      if (!e.collapsible || e.manual !== null) continue;

      out.add(e);
      total -= e.width - COLLAPSED;
    }

    if (out.size === all.length) out.delete(all.at(-1)!);

    return out;
  });

  provide(PANES, { entries, list, collapsed, stacked, active, expanded, width });

  function showLast(): void {
    active.value = null;
    expanded.value = null;
  }
  return { showLast };
}

/** Expands the pane around the calling component over the whole row. `undefined` outside a pane. */
export function usePaneExpansion(): PaneExpansion | undefined {
  return inject(EXPANSION, undefined);
}

/**
 * The element of the pane around the calling component, for a dialog that covers this pane only. `undefined` outside a
 * pane.
 */
export function usePaneElement(): Ref<HTMLElement | undefined> | undefined {
  return inject(ELEMENT, undefined);
}

export interface PaneOptions {
  min: number;
  max: number;
  collapsible: boolean;
  /** The width it starts with. */
  width: number;
  /** The browser keeps the width, shared by all panes with this key. */
  storageKey?: string;
}

/** Registers a pane in the row around it. A toggle pins the person's choice for the pane's lifetime. */
export function usePane(el: Ref<HTMLElement | undefined>, options: PaneOptions) {
  const panes = inject(PANES);
  if (!panes) throw new Error("A Pane needs a parent that calls providePanes().");
  const { min, max, collapsible, width, storageKey } = options;
  const entry = reactive({
    el,
    min,
    max,
    width: storageKey ? storedWidth(storageKey, width, min, max) : width,
    manual: null,
    collapsible,
  }) as Entry;
  panes.entries.add(entry);

  onBeforeUnmount(() => {
    panes.entries.delete(entry);
    if (panes.expanded.value === entry) panes.expanded.value = null;
  });

  const expanded = computed(() => panes.expanded.value === entry);
  const toggleExpand = () => {
    panes.expanded.value = expanded.value ? null : entry;
  };
  provide(EXPANSION, { expanded, toggleExpand, stacked: panes.stacked });
  provide(ELEMENT, el);

  const index = computed(() => panes.list.value.indexOf(entry));
  const shown = computed(() => panes.active.value ?? panes.list.value.length - 1);
  const collapsed = computed(() => !expanded.value && panes.collapsed.value.has(entry));
  const hidden = computed(() =>
    panes.expanded.value ? !expanded.value : panes.stacked.value && index.value !== shown.value,
  );
  const toggle = () => {
    if (!panes.stacked.value && collapsible) entry.manual = !collapsed.value;
  };
  // Shows the pane to the left, in the stacked layout only.
  const back = computed(() =>
    panes.stacked.value && index.value > 0 ? () => (panes.active.value = index.value - 1) : null,
  );

  // The other panes keep at least their `min`, collapsed ones `COLLAPSED`.
  const resize = (to: number) => {
    const others = panes.list.value
      .filter((e) => e !== entry)
      .reduce((sum, e) => sum + (panes.collapsed.value.has(e) ? COLLAPSED : e.min), 0);

    entry.width = Math.max(Math.min(to, max, panes.width.value - others), min);
  };
  const resetWidth = () => (entry.width = width);

  return {
    expanded,
    toggleExpand,
    collapsed,
    hidden,
    stacked: panes.stacked,
    toggle,
    back,
    width: toRef(entry, "width"),
    resize,
    resetWidth,
  };
}

const PREFIX = "tenon-pane-width:";
const widths = new Map<string, Ref<number>>();

/** The width of all panes with `storageKey`. A stored one outside `min` and `max`, or none, starts at `width`. */
function storedWidth(storageKey: string, width: number, min: number, max: number): Ref<number> {
  const key = PREFIX + storageKey;
  // Reading and writing throw where the browser blocks storage. The width then lives as long as the page.
  let stored = NaN;
  try {
    stored = Number.parseFloat(localStorage.getItem(key) ?? "");
  } catch {}

  let shared = widths.get(key);
  if (!shared) {
    const created = ref(stored);
    shared = created;
    widths.set(key, created);
    // On its own: it MUST outlive the pane that happens to come first.
    effectScope(true).run(() =>
      watch(created, (value) => {
        try {
          localStorage.setItem(key, String(value));
        } catch {}
      }),
    );
  }
  if (!Number.isNaN(stored)) shared.value = stored;
  if (!(shared.value >= min && shared.value <= max)) shared.value = width;
  return shared;
}
