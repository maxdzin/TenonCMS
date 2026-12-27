import { defineComponent, h, type VNodeChild } from "vue";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./dialog";

export interface ModalProps {
  title: string;
  description?: string;
  /**
   * Shows a button with a cross in the corner.
   * @defaultValue true
   */
  closeButton?: boolean;
  /**
   * The name of that button for screen readers.
   * @defaultValue "Close"
   */
  closeLabel?: string;
}

/** Everything that belongs to the element of the dialog. The rest goes to `Dialog`. */
const ON_CONTENT = /^(class|style|id|initial-?focus|final-?focus|data-.+|aria-.+)$/i;

/**
 * A dialog with its backdrop, header, close button and footer in place. It takes the props and events of `Dialog`, and
 * a class for its content. It is built from the exported parts only, so you can write your own when you need another.
 */
export const Modal: {
  new (): {
    $props: InstanceType<typeof Dialog>["$props"] &
      ModalProps &
      Pick<InstanceType<typeof DialogContent>["$props"], "initialFocus" | "finalFocus">;
    $slots: {
      /** A `DialogTrigger`, when a button next to the modal opens it. */
      trigger?: () => VNodeChild;
      default?: () => VNodeChild;
      /** Buttons at the bottom. `DialogClose` closes the modal. */
      footer?: () => VNodeChild;
    };
  };
} = /* @__PURE__ */ defineComponent({
  name: "Modal",
  inheritAttrs: false,
  props: {
    title: { type: String, required: true },
    description: String,
    closeButton: { type: Boolean, default: true },
    closeLabel: { type: String, default: "Close" },
  },
  setup:
    (props, { attrs, slots }) =>
    () => {
      const entries = Object.entries(attrs);
      const dialog = Object.fromEntries(entries.filter(([name]) => !ON_CONTENT.test(name)));
      const content = Object.fromEntries(entries.filter(([name]) => ON_CONTENT.test(name)));
      return h(Dialog, dialog, () => [
        slots.trigger?.(),
        h(DialogBackdrop),
        h(DialogContent, content, () => [
          h("div", { class: "tn-dialog-header" }, [
            h(DialogTitle, () => props.title),
            props.description ? h(DialogDescription, () => props.description) : null,
          ]),
          slots.default?.(),
          slots.footer ? h("div", { class: "tn-dialog-footer" }, slots.footer()) : null,
          // Last, so that opening focuses the content first.
          props.closeButton ? h(DialogClose, closeButton(props.closeLabel)) : null,
        ]),
      ]);
    },
}) as never;

const closeButton = (label: string) => ({
  class: "tn-button tn-dialog-x",
  "data-variant": "ghost",
  "data-size": "icon-sm",
  "aria-label": label,
});
