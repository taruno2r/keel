import { createContext, type ChangeEvent } from 'react'

/** What a RadioButtonGroup passes to the RadioButtons inside it. */
export interface RadioButtonGroupContextValue {
  name: string
  /** The group's `error`: every radio button in the group shows its error look. */
  error: boolean
  value?: string
  defaultValue?: string
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void
}

export const RadioButtonGroupContext = createContext<RadioButtonGroupContextValue | null>(null)
