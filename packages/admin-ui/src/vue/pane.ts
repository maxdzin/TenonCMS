import { computed, defineComponent, h, ref, type PropType, type VNodeChild } from "vue";
import { Button } from "./button";
import { COLLAPSED, usePane } from "./panes";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "./scroll-area";

export { providePanes, usePaneElement, usePaneExpansion, type PaneExpansion } from "./panes";

/** The names of a pane's controls, for screen readers and on hover. */
export interface PaneLabels {
  back: string;
  expand: (title: string) => string;
  collapse: (title: string) => string;
  resize: (title: string) => string;
}

export interface PaneProps {
  title: string;
  /**
   * The smallest width in pixels.
   * @defaultValue 300
   */
  min?: number;
  /**
   * The largest width in pixels.
   * @defaultValue 400
   */
  max?: number;
  /** Fills the space that the other panes leave. Such a pane cannot be resized. */
  grow?: boolean;
  /**
   * Whether a press on the title folds the pane, and whether it folds when the panes do not fit.
   * @defaultValue true
   */
  collapsible?: boolean;
  /** The width it starts with. By default `min`. */
  width?: number;
  /**
   * The edge to resize by.
   * @defaultValue "right"
   */
  handle?: "left" | "right";
  /** Renders no header, not even the default one. */
  hideHeader?: boolean;
  /** Keeps the resized width in the browser. Panes with the same key share one width. */
  storageKey?: string;
  /** English by default. */
  labels?: PaneLabels;
}

const LABELS: PaneLabels = {
  back: "Back",
  expand: (title) => `Expand ${title}`,
  collapse: (title) => `Collapse ${title}`,
  resize: (title) => `Resize ${title}`,
};

/** A column in a row of panes. A parent MUST make the row with `providePanes()`. */
export const Pane: {
  new (): {
    $props: PaneProps;
    $slots: {
      /** Replaces the whole header. */
      header?: (slot: { toggle: () => void }) => VNodeChild;
      /** Replaces the title in the header. */
      title?: () => VNodeChild;
      /** Buttons at the end of the header. */
      actions?: (slot: {
        expanded: boolean;
        toggleExpand: () => void;
        stacked: boolean;
      }) => VNodeChild;
      default?: () => VNodeChild;
      /** Below the part that scrolls. */
      footer?: () => VNodeChild;
    };
  };
} = /* @__PURE__ */ defineComponent({
  name: "Pane",
  props: {
    title: { type: String, required: true },
    min: { type: Number, default: 300 },
    max: { type: Number, default: 400 },
    grow: Boolean,
    collapsible: { type: Boolean, default: true },
    width: Number,
    handle: { type: String as PropType<"left" | "right">, default: "right" },
    hideHeader: Boolean,
    storageKey: String,
    labels: { type: Object as PropType<PaneLabels>, default: () => LABELS },
  },
  setup(props, { slots }) {
    const el = ref<HTMLElement>();
    const { min, max, collapsible, storageKey } = props;
    const pane = usePane(el, { min, max, collapsible, width: props.width ?? min, storageKey });

    const style = computed(() => {
      const display = pane.hidden.value ? "none" : undefined;
      if (pane.stacked.value || pane.expanded.value) return { display, flex: "1 1 0", minWidth: 0 };
      if (pane.collapsed.value) return { display, width: `${COLLAPSED}px`, flex: "none" };
      if (props.grow) return { display, minWidth: `${props.min}px`, flex: "1 1 0" };
      return { display, width: `${pane.width.value}px` };
    });

    function startResize(e: PointerEvent): void {
      e.preventDefault();
      const handle = e.currentTarget as HTMLElement;
      const from = pane.width.value;
      const sign = props.handle === "left" ? -1 : 1;
      const move = (ev: PointerEvent) => pane.resize(from + sign * (ev.clientX - e.clientX));

      handle.setPointerCapture(e.pointerId);
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", () => handle.removeEventListener("pointermove", move), {
        once: true,
      });
    }

    const folded = () =>
      h(
        Button,
        {
          class: "tn-pane-collapsed",
          variant: "ghost",
          title: props.labels.expand(props.title),
          onClick: pane.toggle,
        },
        () => h("span", props.title),
      );

    const title = () => {
      if (!props.collapsible) return h("h2", { class: "tn-pane-title" }, props.title);
      const hint = pane.stacked.value ? undefined : props.labels.collapse(props.title);
      return h("div", { class: "tn-pane-title" }, [
        h(
          Button,
          { variant: "ghost", size: "sm", title: hint, onClick: pane.toggle },
          () => props.title,
        ),
      ]);
    };

    const header = () =>
      h("header", { class: "tn-pane-header" }, [
        pane.back.value
          ? h(Button, {
              class: "tn-pane-back",
              variant: "ghost",
              size: "icon-sm",
              "aria-label": props.labels.back,
              onClick: pane.back.value,
            })
          : null,
        slots.title ? slots.title() : title(),
        slots.actions?.({
          expanded: pane.expanded.value,
          toggleExpand: pane.toggleExpand,
          stacked: pane.stacked.value,
        }),
      ]);

    const body = () =>
      h(ScrollArea, { class: "tn-pane-body" }, () => [
        h(ScrollAreaViewport, () =>
          h(ScrollAreaContent, { class: "tn-pane-content" }, () => slots.default?.()),
        ),
        h(ScrollAreaScrollbar, { orientation: "vertical" }, () => h(ScrollAreaThumb)),
      ]);

    const edge = () =>
      h("div", {
        class: "tn-pane-handle",
        "data-handle": props.handle,
        role: "separator",
        "aria-orientation": "vertical",
        "aria-label": props.labels.resize(props.title),
        onPointerdown: startResize,
        onDblclick: pane.resetWidth,
      });

    return () => {
      const open = [
        props.hideHeader ? null : (slots.header?.({ toggle: pane.toggle }) ?? header()),
        body(),
        slots.footer?.(),
        props.grow || pane.stacked.value || pane.expanded.value ? null : edge(),
      ];
      return h(
        "section",
        {
          ref: el,
          class: "tn-pane",
          style: style.value,
          "data-expanded": pane.expanded.value ? "" : undefined,
        },
        pane.collapsed.value ? [folded()] : open,
      );
    };
  },
}) as never;
