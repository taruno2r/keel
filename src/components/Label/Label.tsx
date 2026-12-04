import type { LabelHTMLAttributes } from 'react'
import './Label.css'

export interface LabelProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'children'> {
  /** Same as Figma `label`. Short and specific, like “Email address”. */
  label: string
  /**
   * Same as Figma `required`: adds the required symbol (*) after the label. The symbol is hidden
   * from screen readers, so also mark the field itself as required (TextField does this for you).
   */
  required?: boolean
}

/**
 * Use a label to name a form field, like a text field. Keep it short and specific, and use
 * `required` to mark fields people must fill in. Point it at its field with `htmlFor` so that
 * clicking the label focuses the field and screen readers read it out.
 */
export function Label({ label, required = false, className, ...rest }: LabelProps) {
  return (
    <label className={['keel-label', className].filter(Boolean).join(' ')} {...rest}>
      {label}
      {required && (
        <span className="keel-label__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  )
}
