import type { HTMLAttributes } from 'react'
import type { IconName } from '../../icons/generated/icons'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import './Toast.css'

/** Figma: the status icon in each variant (default has none). */
const STATUS_ICON: Record<Exclude<NonNullable<ToastProps['variant']>, 'default'>, IconName> = {
  success: 'check',
  warning: 'alert',
  danger: 'x',
}

/**
 * `children` is left out: a toast shows only its `title` and `description`. The HTML `title` attribute is
 * replaced by the toast's title.
 */
export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** Same as Figma `title`: what happened, in a few words. One line; longer text ends in “…”. */
  title: string
  /**
   * Figma `description` (show or hide) and `descriptionText` in one prop: more detail under the title.
   * Leave it out for no description. Up to two lines; longer text ends in “…”.
   */
  description?: string
  /**
   * Same as Figma `variant`. `default` for neutral messages, and `success`, `warning` or `danger` for
   * status, with a matching icon and colours.
   */
  variant?: 'default' | 'success' | 'warning' | 'danger'
  /** Called when the close button is pressed. Behaviour, not a design property. */
  onClose?: () => void
  /** The close button's name for screen readers. Defaults to “Close”. Not visible, so not in Figma. */
  closeLabel?: string
}

/**
 * Use a toast to confirm the result of something people just did, like “Changes saved” or “Upload
 * failed”, without interrupting them. Use Success, Warning or Danger to show the outcome, and Default for
 * neutral messages. Keep the title to a few words and put any detail in the description. Toasts
 * disappear on their own, so never use one for something people must act on or read later; use a
 * message on the page instead.
 */
export function Toast({
  title,
  description,
  variant = 'default',
  onClose,
  closeLabel = 'Close',
  className,
  ...rest
}: ToastProps) {
  const classes = ['keel-toast', `keel-toast--${variant}`, className].filter(Boolean).join(' ')
  // Code only: warnings and errors interrupt screen readers (alert); the others wait their turn (status).
  const role = variant === 'warning' || variant === 'danger' ? 'alert' : 'status'
  return (
    <div role={role} className={classes} {...rest}>
      {variant !== 'default' && (
        <span className="keel-toast__status" aria-hidden="true">
          <Icon name={STATUS_ICON[variant]} size="small" color="var(--keel-color-icon-on-feedback)" />
        </span>
      )}
      <div className="keel-toast__text">
        <p className="keel-toast__title">{title}</p>
        {description && <p className="keel-toast__description">{description}</p>}
      </div>
      <IconButton
        iconName="x"
        label={closeLabel}
        variant="ghost"
        size="custom"
        customSize={20}
        iconSize="small"
        onClick={onClose}
        className="keel-toast__close"
      />
    </div>
  )
}
