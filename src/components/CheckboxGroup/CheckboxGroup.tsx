import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { CheckboxGroupContext } from '../Checkbox/context'
import './CheckboxGroup.css'

/** The Keel spacing tokens (`--keel-spacing-*`), for `customGap`. */
export type CheckboxGroupSpacing = '0' | '1x' | '2x' | '3x' | '4x' | '5x' | '6x' | '8x' | '10x' | '12x' | '16x'

/** `...rest` goes to the group's `<div role="group">`, including `aria-labelledby` and `aria-label`. */
export interface CheckboxGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `Checkbox Items` (a slot for Checkbox): the `Checkbox` components in the group, top to bottom. */
  children: ReactNode
  /**
   * Same as Figma `gap`: `default` puts the checkboxes `--keel-spacing-4x` (16px) apart; `custom` uses
   * `customGap`. Defaults to `default`, like Figma.
   */
  gap?: 'default' | 'custom'
  /**
   * Code only (in Figma you set the custom variant's gap to a spacing variable). The spacing token to use
   * when `gap` is `custom`, like `2x` for `--keel-spacing-2x`. Defaults to `6x`, the custom variant's gap
   * in Figma. Ignored when `gap` is `default`.
   */
  customGap?: CheckboxGroupSpacing
  /**
   * Figma `error`: every checkbox in the group shows its error look and is marked invalid (`aria-invalid`),
   * like when at least one option has to be chosen. Clear it once one is. Figma has no error message for
   * the group yet. Defaults to `false`.
   */
  error?: boolean
}

/**
 * Use a checkbox group to stack related checkboxes that answer one question, like which notifications
 * to get. People can select any number of the checkboxes in it. Figma has no heading for the group, so
 * name it for screen readers: point `aria-labelledby` at the heading or question above it, or give it an
 * `aria-label`. Set `error` when at least one option has to be chosen and none is, and clear it once one
 * is. Keep the default `gap`; use `custom` with a `customGap` only when the layout needs
 * tighter or looser spacing.
 */
export function CheckboxGroup({
  children,
  gap = 'default',
  customGap = '6x',
  error = false,
  className,
  style,
  ...rest
}: CheckboxGroupProps) {
  const gapStyle: CSSProperties | undefined =
    gap === 'custom' ? ({ '--keel-checkbox-group-gap': `var(--keel-spacing-${customGap})` } as CSSProperties) : undefined
  return (
    <CheckboxGroupContext.Provider value={{ error }}>
      <div
        role="group"
        className={['keel-checkbox-group', className].filter(Boolean).join(' ')}
        style={gapStyle ? { ...gapStyle, ...style } : style}
        {...rest}
      >
        {children}
      </div>
    </CheckboxGroupContext.Provider>
  )
}
