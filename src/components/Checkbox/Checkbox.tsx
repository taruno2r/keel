import { useContext, useEffect, useRef, type InputHTMLAttributes } from 'react'
import { Icon } from '../Icon'
import { CheckboxGroupContext } from './context'
import './Checkbox.css'

/**
 * The checkbox is a native `<input type="checkbox">`, so keyboard use, forms and screen readers work
 * as usual; `...rest` goes to that input. `type` is fixed, and `size` and `children` don't apply.
 */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'> {
  /** Figma `label`: the text next to the box. Always required, so the checkbox has an accessible name. */
  label: string
  /**
   * Figma `checked` on the nested `.CheckboxInput`: whether the box is checked. Use with `onChange`;
   * use `defaultChecked` instead to let the checkbox manage itself.
   */
  checked?: boolean
  /** Figma `checked` on the nested `.CheckboxInput`, for a checkbox that manages itself. */
  defaultChecked?: boolean
  /**
   * Figma `indeterminate` on the nested `.CheckboxInput`: shows a dash instead of a check, for a
   * “select all” checkbox when only some of its options are selected. Screen readers announce it as
   * “mixed”. It's display only: the browser clears it when the checkbox is clicked, and your
   * `onChange` decides what happens next.
   */
  indeterminate?: boolean
  /**
   * Figma `error` on the nested `.CheckboxInput`: shows the danger look and marks the checkbox as
   * invalid (`aria-invalid`). Figma draws it only unchecked: a checked or indeterminate box keeps its
   * normal look. Inside a `CheckboxGroup`, set the group's `error` instead. Figma has no error message yet.
   */
  error?: boolean
  /**
   * Figma `disabled` on the nested `.CheckboxInput`: the box is shown at `--keel-interactive-disabled`
   * opacity (the label isn't dimmed, as in Figma) and can't be focused or changed.
   */
  disabled?: boolean
}

/**
 * Use a checkbox to let people turn a single option on or off, like agreeing to the terms or choosing
 * which emails to get. Each checkbox works on its own, so people can select any number of them; when
 * only one option can be chosen, don’t use checkboxes. Write the `label` as the option itself, like
 * “Email me about new features”. Use `indeterminate` on a “select all” checkbox when only some of the
 * options under it are selected, and `error` when a required checkbox is left unchecked.
 */
export function Checkbox({
  label,
  indeterminate = false,
  error: ownError = false,
  disabled = false,
  className,
  style,
  'aria-invalid': ariaInvalid,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  // A group's error applies to every checkbox in it.
  const group = useContext(CheckboxGroupContext)
  const error = ownError || Boolean(group?.error)

  // HTML has no indeterminate attribute: it can only be set on the element.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  const classes = ['keel-checkbox', error && 'keel-checkbox--error', disabled && 'keel-checkbox--disabled', className]
    .filter(Boolean)
    .join(' ')

  return (
    <label className={classes} style={style}>
      <span className="keel-checkbox__control">
        <input
          ref={inputRef}
          type="checkbox"
          className="keel-checkbox__input"
          disabled={disabled}
          aria-invalid={ariaInvalid ?? (error || undefined)}
          {...rest}
        />
        <span className="keel-checkbox__box" aria-hidden="true">
          <Icon name="check" size="xsmall" className="keel-checkbox__check" />
          <Icon name="minus" size="xsmall" className="keel-checkbox__dash" />
        </span>
      </span>
      <span className="keel-checkbox__label">{label}</span>
    </label>
  )
}
