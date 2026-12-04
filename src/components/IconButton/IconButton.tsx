import type { ButtonHTMLAttributes } from 'react'
import type { IconName } from '../../icons/generated/icons'
import { Icon, type IconSize } from '../Icon'
import './IconButton.css'

/** Figma: the icon is 16 / 20 / 24px in a 32 / 40 / 48px button, the Icon sizes small / medium / large. */
const ICON_SIZE: Record<NonNullable<IconButtonProps['size']>, IconSize> = { small: 'small', medium: 'medium', large: 'large' }

/**
 * `children` is left out: an icon button shows only its icon. Use `Button` (with `iconLeft` or
 * `iconRight`) when the action needs a visible label.
 */
export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** Same as Figma `iconName`: the icon to show. Figma's default is `copy`. */
  iconName: IconName
  /**
   * What the button does, like “Copy link” or “Close”. Screen readers announce it as the button's name,
   * since there's no visible text. Not in Figma.
   */
  label: string
  /**
   * Same as Figma `variant`. `primary` for the main action, `ghost` for low-emphasis actions, like the
   * tools in a toolbar, and `danger` for destructive actions, like deleting.
   */
  variant?: 'primary' | 'ghost' | 'danger'
  /** Same as Figma `size`: `small` (32px square), `medium` (40px) or `large` (48px). */
  size?: 'small' | 'medium' | 'large'
  /**
   * Same as Figma `disabled` (its own property, separate from `State`): shown at
   * `--keel-interactive-disabled` opacity, with no hover, press or focus. A disabled button can't be
   * focused or clicked, so say nearby why the action is unavailable.
   */
  disabled?: boolean
}

/**
 * Use an icon button for a common action that a familiar icon explains on its own, like copying, closing
 * or opening a menu, when there isn't room for a label. Use Primary for the main action, Ghost for
 * low-emphasis actions, like the tools in a toolbar, and Danger for destructive actions, like deleting.
 * Always give it a label that says what it does, for screen readers. When the icon might not be clear,
 * use a button with a visible label instead.
 */
export function IconButton({
  iconName,
  label,
  variant = 'primary',
  size = 'small',
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  const classes = ['keel-icon-button', `keel-icon-button--${variant}`, `keel-icon-button--${size}`, className]
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type} className={classes} aria-label={label} {...rest}>
      <Icon name={iconName} size={ICON_SIZE[size]} className="keel-icon-button__icon" />
    </button>
  )
}
