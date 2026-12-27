import type { ComponentProps, JSX, ReactNode } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./dialog";

export interface ModalProps
  extends
    Omit<ComponentProps<typeof Dialog>, "children">,
    Pick<ComponentProps<typeof DialogContent>, "className" | "initialFocus" | "finalFocus"> {
  title: string;
  description?: string;
  /** A `DialogTrigger`, when a button next to the modal opens it. */
  trigger?: ReactNode;
  children?: ReactNode;
  /** Buttons at the bottom. `DialogClose` closes the modal. */
  footer?: ReactNode;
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

/**
 * A dialog with its backdrop, header, close button and footer in place. It takes the props and events of `Dialog`, and
 * a class for its content. It is built from the exported parts only, so you can write your own when you need another.
 */
export function Modal({
  title,
  description,
  trigger,
  children,
  footer,
  closeButton = true,
  closeLabel = "Close",
  className,
  initialFocus,
  finalFocus,
  ...dialog
}: ModalProps): JSX.Element {
  return (
    <Dialog {...dialog}>
      {trigger}
      <DialogBackdrop />
      <DialogContent className={className} initialFocus={initialFocus} finalFocus={finalFocus}>
        <div className="tn-dialog-header">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </div>
        {children}
        {footer && <div className="tn-dialog-footer">{footer}</div>}
        {/* Last, so that opening focuses the content first. */}
        {closeButton && (
          <DialogClose
            className="tn-button tn-dialog-x"
            data-variant="ghost"
            data-size="icon-sm"
            aria-label={closeLabel}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
