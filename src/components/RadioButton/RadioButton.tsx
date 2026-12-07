import { useContext, type ChangeEvent, type InputHTMLAttributes } from 'react'
import { RadioButtonGroupContext } from './context'
import './RadioButton.css'

/**
 * The radio button is a native `<input type="radio">`, so arrow keys, forms and screen readers work as
 * usual; `...rest` goes to that input. `type` is fixed, and `size` and `children` don't apply. Inside a
 * `RadioButtonGroup`, the group sets `name` and which radio is checked, from its `value` or `defaultValue`.
 */
export interface RadioButtonProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children' | 'value'> {
  /** Figma `label`: the text next to the circle. Always required, so the radio button has an accessible name. */
  label: string
  /**
   * Code only: the value this option stands for, sent with the form and passed to the group's `onChange`
   * when the option is picked. Figma's label is only the text people see.
   */
  value: string
  /**
   * Figma `checked` on the nested `.RadioButtonInput`: whether this option is the one selected. Inside a
   * `RadioButtonGroup`, set the group's `value` instead.
   */
  checked?: boolean
  /** Figma `checked` on the nested `.RadioButtonInput`, for a radio button that manages itself. */
  defaultChecked?: boolean
  /**
   * Figma `error` on the nested `.RadioButtonInput`: shows the danger look (a light danger fill and ring) and marks the radio button as
   * invalid (`aria-invalid`). Inside a `RadioButtonGroup`, set the group's `error` instead, which applies to
   * every option. Figma draws it only unchecked: a checked radio button keeps its checked look.
   */
  error?: boolean
  /**
   * Figma `disabled` on the nested `.RadioButtonInput`: the circle is shown at `--keel-interactive-disabled`
   * opacity (the label isn't dimmed, as in Figma) and can't be focused or picked.
   */
  disabled?: boolean
}

/**
 * Use radio buttons to let people choose exactly one option from a short list, like a delivery speed.
 * Put them in a `RadioButtonGroup`, so only one can be selected at a time. When people can choose any
 * number of options, use checkboxes instead. Write the `label` as the option itself, like “Standard
 * delivery”. When a required question is left unanswered, set `error` on the group, and clear it once
 * an option is picked.
 */
export function RadioButton({
  label,
  value,
  checked,
  defaultChecked,
  error: ownError = false,
  disabled = false,
  name,
  onChange,
  className,
  style,
  'aria-invalid': ariaInvalid,
  ...rest
}: RadioButtonProps) {
  const group = useContext(RadioButtonGroupContext)
  // A group's error applies to every radio button in it.
  const error = ownError || Boolean(group?.error)

  // In a group, the group decides the name and which option is checked; its own props win otherwise.
  const groupChecked = group && group.value !== undefined ? group.value === value : undefined
  const groupDefaultChecked = group && group.defaultValue !== undefined ? group.defaultValue === value : undefined
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    if (event.target.checked) group?.onChange?.(value, event)
  }

  const classes = ['keel-radio-button', error && 'keel-radio-button--error', disabled && 'keel-radio-button--disabled', className]
    .filter(Boolean)
    .join(' ')

  return (
    <label className={classes} style={style}>
      <span className="keel-radio-button__control">
        <input
          type="radio"
          className="keel-radio-button__input"
          name={group?.name ?? name}
          value={value}
          checked={groupChecked ?? checked}
          defaultChecked={groupChecked === undefined ? (groupDefaultChecked ?? defaultChecked) : undefined}
          disabled={disabled}
          aria-invalid={ariaInvalid ?? (error || undefined)}
          onChange={handleChange}
          {...rest}
        />
        <span className="keel-radio-button__circle" aria-hidden="true">
          <span className="keel-radio-button__dot" />
        </span>
      </span>
      <span className="keel-radio-button__label">{label}</span>
    </label>
  )
}
