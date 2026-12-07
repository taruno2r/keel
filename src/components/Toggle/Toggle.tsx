import type { InputHTMLAttributes } from 'react'
import './Toggle.css'

/**
 * The toggle is a native `<input type="checkbox" role="switch">`, so keyboard use, forms and screen readers
 * work as usual (screen readers say “switch, on” or “off”); `...rest` goes to that input. It has no label of
 * its own: name it with a visible label pointing at its `id` (`<Label htmlFor>`), with `aria-labelledby`, or
 * with `aria-label`. `type` and `role` are fixed, and `size` and `children` don't apply. `className` and
 * `style` go to the wrapper.
 */
export interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'size' | 'children'> {
  /** Same as Figma `checked`: whether the toggle is on. Use with `onChange`; use `defaultChecked` instead to let the toggle manage itself. */
  checked?: boolean
  /** Figma `checked`, for a toggle that manages itself. */
  defaultChecked?: boolean
  /**
   * Same as Figma `disabled`: the whole toggle is shown at `--keel-interactive-disabled` opacity and can't be
   * focused or changed.
   */
  disabled?: boolean
}

/**
 * Use a toggle to turn a single setting on or off when the change takes effect straight away, like
 * turning on notifications. For a choice that’s only saved when a form is submitted, use a checkbox
 * instead. Always put a label next to it that names the setting, like “Email notifications”, and point
 * the label at the toggle (`<Label htmlFor>`), so clicking the label works and screen readers read it.
 */
export function Toggle({ disabled = false, className, style, ...rest }: ToggleProps) {
  return (
    <span className={['keel-toggle', disabled && 'keel-toggle--disabled', className].filter(Boolean).join(' ')} style={style}>
      <input type="checkbox" role="switch" className="keel-toggle__input" disabled={disabled} {...rest} />
      <span className="keel-toggle__track" aria-hidden="true">
        <span className="keel-toggle__knob" />
      </span>
    </span>
  )
}
