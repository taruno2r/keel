import { useId, useRef, type MouseEvent, type TextareaHTMLAttributes } from 'react'
import { Icon } from '../Icon'
import { Label } from '../Label'
import './TextArea.css'

/**
 * `placeholder` is left out on purpose, as in TextField: Figma doesn't design placeholder text yet.
 * `rows` and `cols` are left out too: the box is sized by Figma's heights (128px, at least 80px) and
 * people can drag it taller or wider.
 */
export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'placeholder' | 'rows' | 'cols'> {
  /**
   * Figma `label` on the exposed nested Label: the label text. Always required, so the text area has an
   * accessible name; set `showLabel` to false to leave it off screen.
   */
  label: string
  /**
   * Figma `showLabel`: shows the label (the default). Set it to false to hide it; screen readers still
   * announce it (it becomes the text area's `aria-label`).
   */
  showLabel?: boolean
  /**
   * Figma `required` on the exposed nested Label: shows the required symbol (*) and marks the text
   * area as required.
   */
  required?: boolean
  /**
   * Figma `description` and `descriptionText`: helper text under the text area, like how much to
   * write. Leave it out for none. It stays visible while `error` is set, under the error message, as
   * in Figma.
   */
  description?: string
  /**
   * Figma `error` = `true` and `errorText`: what's wrong and how to fix it. Setting it shows the
   * error look (danger border, background and text, and the `circle-alert` icon) and the message
   * directly under the text area, above any description. Leave it out, or pass an empty string,
   * when the value is valid.
   */
  error?: string
  /**
   * Figma `disabled` = `true` (drawn only with `State` = `default` and `error` = `false`): the box is
   * shown at `--keel-interactive-disabled` opacity (the label and description are not dimmed, as in
   * Figma) and can't be focused, edited or resized.
   */
  disabled?: boolean
}

/**
 * Use a text area to let people enter longer text over several lines, like a comment, a message or
 * a description. For a single line, like a name or an email address, use a text field. Always give it
 * a clear label. Use `description` for a hint, and `error` to explain what's wrong and how to fix it.
 */
export function TextArea({
  label,
  showLabel = true,
  required = false,
  description,
  error,
  disabled = false,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: TextAreaProps) {
  const autoId = useId()
  const controlRef = useRef<HTMLTextAreaElement>(null)
  const controlId = id ?? `${autoId}-textarea`
  const hasError = Boolean(error)
  const errorId = `${autoId}-error`
  const descriptionId = `${autoId}-description`
  // Screen readers read the error first, then the description: the same order as on screen.
  const describedBy =
    [ariaDescribedBy, hasError ? errorId : undefined, description ? descriptionId : undefined].filter(Boolean).join(' ') ||
    undefined

  const classes = ['keel-text-area', hasError && 'keel-text-area--error', disabled && 'keel-text-area--disabled', className]
    .filter(Boolean)
    .join(' ')

  // The whole box looks like the field, so a click on its padding or the icon focuses the text area
  // (mouse only: keyboard and screen reader users reach the text area itself). A press on the resize
  // corner is left alone so the drag still works.
  const focusControl = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled || event.target === controlRef.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const onResizeCorner = event.clientX > box.right - 16 && event.clientY > box.bottom - 16
    if (onResizeCorner) return
    event.preventDefault()
    controlRef.current?.focus()
  }

  return (
    <div className={classes}>
      {showLabel && <Label label={label} required={required} htmlFor={controlId} />}
      <div className="keel-text-area__input" onMouseDown={focusControl}>
        <textarea
          ref={controlRef}
          id={controlId}
          className="keel-text-area__control"
          disabled={disabled}
          required={required}
          aria-label={showLabel ? undefined : label}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          {...rest}
        />
        {hasError && (
          <Icon name="circle-alert" size="medium" color="var(--keel-color-icon-danger)" className="keel-text-area__icon" />
        )}
      </div>
      {hasError && (
        <p id={errorId} className="keel-text-area__error">
          {error}
        </p>
      )}
      {description && (
        <p id={descriptionId} className="keel-text-area__description">
          {description}
        </p>
      )}
    </div>
  )
}
