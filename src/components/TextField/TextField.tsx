import { useId, useRef, type InputHTMLAttributes, type MouseEvent } from 'react'
import { Icon } from '../Icon'
import { Label } from '../Label'
import './TextField.css'

/**
 * `placeholder` is left out on purpose: Figma doesn't design placeholder text yet. It will be added
 * once it's designed.
 */
export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'placeholder'> {
  /**
   * The text of Figma's nested Label (its `label`). Always required, so the field has an accessible
   * name; use `hideLabel` to leave it off screen.
   */
  label: string
  /**
   * Figma `label` = false: hides the label. Screen readers still announce it (it becomes the
   * field's `aria-label`).
   */
  hideLabel?: boolean
  /** Figma Label `required`: shows the required symbol (*) and marks the field as required. */
  required?: boolean
  /**
   * Figma `description` and `descriptionText`: helper text under the field, like a format hint.
   * Leave it out for none. It stays visible while `error` is set, under the error message, as in Figma.
   */
  description?: string
  /**
   * Figma `error` = `true` and `errorText`: what's wrong and how to fix it. Setting it shows the
   * error look (danger border, background and text, and the `circle-alert` icon) and the message
   * directly under the field, above any description. Leave it out, or pass an empty string, when
   * the value is valid.
   */
  error?: string
  /**
   * Figma `disabled` = `true` (drawn only with `State` = `default` and `error` = `false`): the field
   * is shown at `--keel-interactive-disabled` opacity (the label and description are not dimmed, as
   * in Figma) and can't be focused or edited.
   */
  disabled?: boolean
}

/**
 * Use a text field to let people enter a short piece of text on one line, like a name, an email
 * address or a search term. Always give it a clear label. Use `description` for a hint about the
 * format, and `error` to explain what's wrong and how to fix it.
 *
 * Figma's `inputText` and `Populated` are the field's value: pass `value` (with `onChange`) or
 * `defaultValue`. Hover, active and focus are real browser states (`:hover`, `:active` and
 * `:focus-visible` on the input), matching Figma's `State` = `hover` / `active` / `focused` variants.
 * They combine with `error`, as in Figma: an error field keeps its error look on hover and press, and
 * shows the focus ring when focused.
 */
export function TextField({
  label,
  hideLabel = false,
  required = false,
  description,
  error,
  disabled = false,
  id,
  className,
  type = 'text',
  'aria-describedby': ariaDescribedBy,
  ...rest
}: TextFieldProps) {
  const autoId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = id ?? `${autoId}-input`
  const hasError = Boolean(error)
  const errorId = `${autoId}-error`
  const descriptionId = `${autoId}-description`
  // Screen readers read the error first, then the description: the same order as on screen.
  const describedBy =
    [ariaDescribedBy, hasError ? errorId : undefined, description ? descriptionId : undefined].filter(Boolean).join(' ') ||
    undefined

  const classes = ['keel-text-field', hasError && 'keel-text-field--error', disabled && 'keel-text-field--disabled', className]
    .filter(Boolean)
    .join(' ')

  // The whole input box looks like the field, so a click on its padding or the icon focuses the input
  // (mouse only: keyboard and screen reader users reach the input itself).
  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled || event.target === inputRef.current) return
    event.preventDefault()
    inputRef.current?.focus()
  }

  return (
    <div className={classes}>
      {!hideLabel && <Label label={label} required={required} htmlFor={inputId} />}
      <div className="keel-text-field__input" onMouseDown={focusInput}>
        <input
          ref={inputRef}
          id={inputId}
          type={type}
          className="keel-text-field__control"
          disabled={disabled}
          required={required}
          aria-label={hideLabel ? label : undefined}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          {...rest}
        />
        {hasError && (
          <Icon name="circle-alert" size="medium" color="var(--keel-color-icon-danger)" className="keel-text-field__icon" />
        )}
      </div>
      {hasError && (
        <p id={errorId} className="keel-text-field__error">
          {error}
        </p>
      )}
      {description && (
        <p id={descriptionId} className="keel-text-field__description">
          {description}
        </p>
      )}
    </div>
  )
}
