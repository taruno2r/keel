import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import type { IconName } from '../../icons/generated/icons'
import { Icon, type IconSize } from '../Icon'
import './IconButton.css'

/** Figma: the icon is 16 / 20 / 24px in a 32 / 40 / 48px button, the Icon sizes small / medium / large. */
const ICON_SIZE: Record<Exclude<NonNullable<IconButtonProps['size']>, 'custom'>, IconSize> = {
  small: 'small',
  medium: 'medium',
  large: 'large',
}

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
  /**
   * Same as Figma `size`: `small` (32px square), `medium` (40px), `large` (48px), or `custom`, a square
   * of `customSize` with an icon of `iconSize`.
   */
  size?: 'small' | 'medium' | 'large' | 'custom'
  /**
   * Width and height in pixels when `size` is `custom`. Defaults to 32, the custom variant's size in
   * Figma, where you resize the instance instead. Ignored for the other sizes.
   */
  customSize?: number
  /**
   * The icon's size when `size` is `custom`: Figma's nested Icon `size` on the custom variant (`xsmall`
   * 12px, `small` 16px, `medium` 20px, `large` 24px, or `custom` for `iconCustomSize`). Defaults to
   * `small`, like Figma. The other sizes set their own icon size.
   */
  iconSize?: IconSize
  /**
   * The icon's width and height in pixels when `size` and `iconSize` are both `custom`, like Icon's
   * `customSize`. Defaults to 32, as on Icon.
   */
  iconCustomSize?: number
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
  customSize = 32,
  iconSize = 'small',
  iconCustomSize,
  type = 'button',
  className,
  style,
  ...rest
}: IconButtonProps) {
  const classes = ['keel-icon-button', `keel-icon-button--${variant}`, `keel-icon-button--${size}`, className]
    .filter(Boolean)
    .join(' ')
  const custom = size === 'custom'
  // A custom size is a fixed square, like the custom variant resized on the instance in Figma.
  const sizeStyle: CSSProperties | undefined = custom ? { width: customSize, height: customSize, ...style } : style
  return (
    <button type={type} className={classes} aria-label={label} style={sizeStyle} {...rest}>
      <Icon
        name={iconName}
        size={custom ? iconSize : ICON_SIZE[size]}
        customSize={custom ? iconCustomSize : undefined}
        className="keel-icon-button__icon"
      />
    </button>
  )
}
