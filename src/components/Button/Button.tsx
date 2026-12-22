import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { IconName } from '../../icons/generated/icons'
import { Icon, ICON_SIZES, type IconSize } from '../Icon'
import { Spinner } from '../Spinner'
import './Button.css'

/** Figma: the icon slots use the Icon component one size below the button. */
const ICON_SIZE: Record<NonNullable<ButtonProps['size']>, Exclude<IconSize, 'custom'>> = { small: 'xsmall', medium: 'small', large: 'medium' }

/** Figma: the loading Spinner takes the same colour as the icons on each variant (secondary and ghost keep its
 * default, icon/default). */
const SPINNER_COLOR: Partial<Record<NonNullable<ButtonProps['variant']>, string>> = {
  primary: 'var(--keel-color-icon-on-accent)',
  danger: 'var(--keel-color-icon-on-feedback)',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Same as Figma `variant`. `primary` for the main action, `secondary` for supporting actions,
   * `ghost` for low-emphasis actions, `danger` for destructive actions like deleting.
   */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  /** Same as Figma `size`: `small` (32px tall), `medium` (40px) or `large` (48px). */
  size?: 'small' | 'medium' | 'large'
  /**
   * Figma `iconLeft` (show or hide) and `iconLeftName` (which icon) in one prop: an icon before the
   * label. Pass an icon name (Figma's default is `search`); leave it out for no icon. Sized to the
   * button (12 / 16 / 20px) and coloured per variant; neither can be changed.
   */
  iconLeft?: IconName
  /**
   * Figma `iconRight` (show or hide) and `iconRightName` (which icon) in one prop: an icon after the
   * label. Pass an icon name (Figma's default is `chevron-down`); leave it out for no icon.
   */
  iconRight?: IconName
  /**
   * Same as Figma `disabled` (its own property, separate from `State`): shown at
   * `--keel-interactive-disabled` opacity, with no hover, press or focus. A disabled button can't be focused or clicked, so say nearby why the action is unavailable.
   */
  disabled?: boolean
  /**
   * Same as Figma `loading`: a Spinner after the label (and after `iconRight`), at the icon size and colour,
   * while the action is being processed. Figma draws loading only with `disabled` = `true`, so a loading button
   * is also disabled: the disabled look, and it can't be focused or clicked. The label stays, so keep it the
   * same while loading. The button is marked `aria-busy`; the spinner itself isn't announced.
   */
  loading?: boolean
  /**
   * Code only (in Figma you resize the instance). The button's width: a number of pixels (`240`), or a string in
   * px or % (`'240px'`, `'100%'` to fill its container). Leave it out to fit the label, as in Figma. It never goes
   * below the size's minimum width (44 / 55 / 67px) or past its container, and a label that doesn't fit ends in
   * "…". The content stays centred.
   */
  width?: number | `${number}px` | `${number}%`
  /** Figma `label`. A concise, action-oriented label. */
  children: ReactNode
}

/**
 * Use a button to trigger an action, like submitting a form, saving changes,
 * or confirming a choice. Use Primary for the main action in a page or dialog,
 * and Secondary for supporting actions next to it. Use Ghost for low-emphasis
 * actions, and Danger for destructive actions like deleting. To take people to
 * another page, use a link instead.
 */
export function Button({
  variant = 'primary',
  size = 'small',
  iconLeft,
  iconRight,
  disabled = false,
  loading = false,
  width,
  type = 'button',
  className,
  style,
  children,
  ...rest
}: ButtonProps) {
  const classes = ['keel-button', `keel-button--${variant}`, `keel-button--${size}`, className].filter(Boolean).join(' ')
  return (
    <button
      type={type}
      className={classes}
      style={width === undefined ? style : { width, ...style }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {iconLeft && <Icon name={iconLeft} size={ICON_SIZE[size]} className="keel-button__icon" />}
      <span className="keel-button__label">{children}</span>
      {iconRight && <Icon name={iconRight} size={ICON_SIZE[size]} className="keel-button__icon" />}
      {loading && <Spinner size={ICON_SIZES[ICON_SIZE[size]]} color={SPINNER_COLOR[variant]} label="" />}
    </button>
  )
}
