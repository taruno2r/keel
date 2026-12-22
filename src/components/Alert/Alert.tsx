import type { HTMLAttributes } from 'react'
import type { IconName } from '../../icons/generated/icons'
import { Icon } from '../Icon'
import './Alert.css'

type AlertVariant = 'default' | 'success' | 'warning' | 'danger'

/** Figma: each variant's icon and its colour. */
const ICON: Record<AlertVariant, { name: IconName; color: string }> = {
  default: { name: 'info', color: 'var(--keel-color-icon-default)' },
  success: { name: 'circle-check', color: 'var(--keel-color-icon-success)' },
  warning: { name: 'circle-alert', color: 'var(--keel-color-icon-warning)' },
  danger: { name: 'triangle-alert', color: 'var(--keel-color-icon-danger)' },
}

/**
 * `children` is left out: an alert shows only its `title` and `description`. The HTML `title` attribute is
 * replaced by the alert's title. There's no close button: an alert stays until the situation changes.
 */
export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** Same as Figma `title`: the message, in a few words. One line; longer text ends in “…”. */
  title: string
  /**
   * Figma `description` (show or hide) and `descriptionText` in one prop: more detail under the title.
   * Leave it out for no description. Up to two lines; longer text ends in “…”.
   */
  description?: string
  /**
   * Same as Figma `variant`. `default` for neutral information, and `success`, `warning` or `danger` for the
   * kind of message, with a matching icon and colours.
   */
  variant?: AlertVariant
}

/**
 * Use an alert to show an important message on the page that stays until the situation changes, like a form
 * that couldn't be submitted or an account that needs attention. Use Success, Warning or Danger to show the
 * kind of message, and Default for neutral information. Keep the title short and put any detail in the
 * description. People can't dismiss an alert; for a brief confirmation of something people just did, use a
 * toast instead.
 */
export function Alert({ title, description, variant = 'default', className, ...rest }: AlertProps) {
  const classes = ['keel-alert', `keel-alert--${variant}`, className].filter(Boolean).join(' ')
  // Code only, as on Toast: warnings and errors interrupt screen readers (alert); the others wait their turn
  // (status). Either way, an alert that appears after an action, like a failed submit, is read out.
  const role = variant === 'warning' || variant === 'danger' ? 'alert' : 'status'
  return (
    <div role={role} className={classes} {...rest}>
      <Icon name={ICON[variant].name} size="medium" color={ICON[variant].color} className="keel-alert__icon" />
      <div className="keel-alert__text">
        <p className="keel-alert__title">{title}</p>
        {description && <p className="keel-alert__description">{description}</p>}
      </div>
    </div>
  )
}
