import { useEffect, useId, useRef, type DialogHTMLAttributes, type KeyboardEvent, type SyntheticEvent } from 'react'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import './Modal.css'

/**
 * A native modal `<dialog>`: it sits in the browser's top layer above an overlay (Figma's Overlay component,
 * drawn as the dialog's backdrop), keeps keyboard focus inside, and makes the page behind it inert.
 * `open`, `title` and `onClose` are the modal's own, so the dialog element's attributes of those names are
 * left out, and so is `children`: Figma has no content area, only the title and description.
 */
export interface ModalProps
  extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title' | 'onClose' | 'onCancel' | 'children'> {
  /** Code only: whether the modal is showing. Figma draws it open. Control it from your state. */
  open: boolean
  /** Same as Figma `title`: what the modal is about. Up to two lines; longer text ends in “…”. */
  title: string
  /** Same as Figma `description`: what happens next, or what people need to decide. */
  description: string
  /**
   * Figma `Primary Action.label` (the label on the exposed Primary Action Button): the primary button's label,
   * the main action (“Delete project”). The button is always primary and small, as in Figma.
   */
  primaryAction: string
  /** Code only: called when the primary button is pressed. */
  onPrimaryAction: () => void
  /**
   * Figma `showSecondaryAction` (show or hide) and `Secondary Action.label` (the label on the exposed Secondary
   * Action Button) in one prop: a small ghost button before the primary one, usually the way to back out
   * (“Cancel”). Leave it out for no secondary button.
   */
  secondaryAction?: string
  /** Code only: called when the secondary button is pressed. */
  onSecondaryAction?: () => void
  /**
   * Figma `ShowCloseButton`: the close button in the top corner. When it's shown, Escape does the
   * same as pressing it; when it's hidden, people must choose one of the actions, and Escape does nothing.
   */
  showCloseButton?: boolean
  /** Code only: called when the close button or Escape is pressed. Set `open` to `false` in it. */
  onClose?: () => void
  /** The close button's name for screen readers. Defaults to “Close”. Not visible, so not in Figma. */
  closeLabel?: string
}

/**
 * Use a modal to ask people to confirm or decide something before they carry on, like discarding unsaved
 * changes or deleting a project. A modal blocks the page until people choose, so keep it for decisions that
 * can’t wait; for a message that needs no answer, use an alert or a toast instead. Write the `title` as a
 * short question or statement, label the `primaryAction` with what will happen (“Delete project”) and the
 * `secondaryAction` with how to back out (“Cancel”). Hide the close button only when people must choose one
 * of the actions.
 */
export function Modal({
  open,
  title,
  description,
  primaryAction,
  onPrimaryAction,
  secondaryAction,
  onSecondaryAction,
  showCloseButton = true,
  onClose,
  closeLabel = 'Close',
  className,
  onKeyDown,
  ...rest
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const classes = ['keel-modal', className].filter(Boolean).join(' ')

  // `open` drives the native dialog: showModal() puts it in the top layer with its backdrop and moves focus
  // into it; close() returns focus to where it was.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Escape: the browser would close the dialog itself. The modal is controlled, so Escape only calls
  // `onClose` (and only when the close button is shown); the parent decides whether it closes.
  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    onKeyDown?.(event)
    if (event.key !== 'Escape' || event.defaultPrevented) return
    event.preventDefault()
    if (showCloseButton) onClose?.()
  }
  // Other close requests (like Android's back gesture) arrive as `cancel`: treat them as Escape.
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    if (showCloseButton) onClose?.()
  }
  // If the browser closes the dialog anyway while `open` is still true, show it again.
  const handleClose = () => {
    if (open && ref.current && !ref.current.open) ref.current.showModal()
  }

  return (
    <dialog
      ref={ref}
      className={classes}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      // Clicking the overlay never closes the modal (the native modal dialog doesn't by default; this says
      // so for browsers that support `closedby`), and with no close button, nor does Escape.
      closedby={showCloseButton ? 'closerequest' : 'none'}
      onKeyDown={handleKeyDown}
      onCancel={handleCancel}
      onClose={handleClose}
      {...rest}
    >
      <div className="keel-modal__header">
        <div className="keel-modal__text">
          <h2 id={titleId} className="keel-modal__title">
            {title}
          </h2>
          <p id={descriptionId} className="keel-modal__description">
            {description}
          </p>
        </div>
        {showCloseButton && (
          <IconButton
            iconName="x"
            label={closeLabel}
            variant="ghost"
            size="custom"
            customSize={20}
            iconSize="small"
            onClick={onClose}
            className="keel-modal__close"
          />
        )}
      </div>
      <div className="keel-modal__actions">
        {secondaryAction && (
          <Button variant="ghost" size="small" onClick={onSecondaryAction}>
            {secondaryAction}
          </Button>
        )}
        <Button variant="primary" size="small" onClick={onPrimaryAction}>
          {primaryAction}
        </Button>
      </div>
    </dialog>
  )
}

// `closedby` is a new dialog attribute that React's types don't list yet. Merged into React's own interface,
// which already extends HTMLAttributes (repeating it here breaks the package's type declarations).
declare module 'react' {
  interface DialogHTMLAttributes<T> {
    closedby?: 'any' | 'closerequest' | 'none'
  }
}
