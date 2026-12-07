import { useId, type ChangeEvent, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { RadioButtonGroupContext } from '../RadioButton/context'
import './RadioButtonGroup.css'

/** The Keel spacing tokens (`--keel-spacing-*`), for `customGap`. */
export type RadioButtonGroupSpacing = '0' | '1x' | '2x' | '3x' | '4x' | '5x' | '6x' | '8x' | '10x' | '12x' | '16x'

/**
 * `...rest` goes to the group's `<div role="radiogroup">`, including `aria-labelledby` and `aria-label`.
 * `onChange` and `defaultValue` are the group's own, so the div's are left out.
 */
export interface RadioButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Figma `RadioButton Items` (a slot for RadioButton): the `RadioButton` components in the group, top to bottom. */
  children: ReactNode
  /**
   * Same as Figma `gap`: `default` puts the radio buttons `--keel-spacing-4x` (16px) apart; `custom` uses
   * `customGap`. Defaults to `default`, like Figma.
   */
  gap?: 'default' | 'custom'
  /**
   * Code only (in Figma you set the custom variant's gap to a spacing variable). The spacing token to use
   * when `gap` is `custom`, like `2x` for `--keel-spacing-2x`. Defaults to `6x`, the custom variant's gap
   * in Figma. Ignored when `gap` is `default`.
   */
  customGap?: RadioButtonGroupSpacing
  /**
   * Figma `error`: every radio button in the group shows its error look, and the group and its options are
   * marked invalid (`aria-invalid`), like when a required question is left unanswered. Clear it once an
   * option is picked. Figma has no error message for the group yet. Defaults to `false`.
   */
  error?: boolean
  /**
   * Code only: the form field name every radio button in the group shares, which is what lets only one be
   * selected and the arrow keys move between them. Defaults to a generated name.
   */
  name?: string
  /** Code only: the `value` of the selected radio button. Use with `onChange`; use `defaultValue` instead to let the group manage itself. */
  value?: string
  /** Code only: the `value` of the radio button selected at first, for a group that manages itself. */
  defaultValue?: string
  /** Code only: called with the picked radio button's `value` when the selection changes. */
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void
}

/**
 * Use a radio button group to stack the radio buttons that answer one question, like which delivery
 * speed to use. Only one of them can be selected, and the arrow keys move between them. Figma has no
 * heading for the group, so name it for screen readers: point `aria-labelledby` at the question above it,
 * or give it an `aria-label`. Set the selected option with `value` (or `defaultValue`). Set `error` when
 * the question is required and left unanswered, and clear it once an option is picked. Keep the default
 * `gap`; use `custom` with a `customGap` only when the layout needs tighter or looser spacing.
 */
export function RadioButtonGroup({
  children,
  gap = 'default',
  customGap = '6x',
  error = false,
  name,
  value,
  defaultValue,
  onChange,
  className,
  style,
  ...rest
}: RadioButtonGroupProps) {
  const generatedName = useId()
  const gapStyle: CSSProperties | undefined =
    gap === 'custom' ? ({ '--keel-radio-button-group-gap': `var(--keel-spacing-${customGap})` } as CSSProperties) : undefined
  return (
    <RadioButtonGroupContext.Provider value={{ name: name ?? generatedName, error, value, defaultValue, onChange }}>
      <div
        role="radiogroup"
        aria-invalid={error || undefined}
        className={['keel-radio-button-group', className].filter(Boolean).join(' ')}
        style={gapStyle ? { ...gapStyle, ...style } : style}
        {...rest}
      >
        {children}
      </div>
    </RadioButtonGroupContext.Provider>
  )
}
