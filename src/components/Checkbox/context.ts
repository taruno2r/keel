import { createContext } from 'react'

/** What a CheckboxGroup passes to the Checkboxes inside it. */
export interface CheckboxGroupContextValue {
  /** The group's `error`: every checkbox in the group shows its error look. */
  error: boolean
}

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null)
