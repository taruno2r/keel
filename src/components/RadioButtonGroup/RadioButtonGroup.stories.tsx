import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, fn, userEvent } from 'storybook/test'
import { RadioButton } from '../RadioButton'
import { RadioButtonGroup } from './RadioButtonGroup'

const options = () => (
  <>
    <RadioButton value="standard" label="Standard delivery" />
    <RadioButton value="express" label="Express delivery" />
    <RadioButton value="pickup" label="Pick up in store" />
  </>
)

const meta = {
  title: 'Components/Forms/RadioButtonGroup',
  component: RadioButtonGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a radio button group to stack the radio buttons that answer one question, like which delivery speed to ' +
          'use. Only one of them can be selected, and the arrow keys move between them. Figma has no heading for the ' +
          'group, so name it for screen readers: point `aria-labelledby` at the question above it, or give it an ' +
          '`aria-label`. Set the selected option with `value` (or `defaultValue`). Set `error` when the question is ' +
          'required and left unanswered, and clear it once an option is picked. Keep the default `gap`; use ' +
          '`custom` with a `customGap` only when the layout needs tighter or looser spacing.',
      },
    },
  },
  // Figma's component is 328px wide; the group fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 328 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-label': 'Delivery',
    onChange: fn(),
    children: options(),
  },
  argTypes: {
    children: { control: false },
    gap: { control: 'radio', options: ['default', 'custom'] },
    customGap: {
      control: 'select',
      options: ['0', '1x', '2x', '3x', '4x', '5x', '6x', '8x', '10x', '12x', '16x'],
      if: { arg: 'gap', eq: 'custom' },
    },
    error: { control: 'boolean' },
    name: { control: 'text' },
    value: { control: 'select', options: ['standard', 'express', 'pickup'] },
    defaultValue: { control: 'select', options: ['standard', 'express', 'pickup'] },
  },
  // Like an app: picking an option answers the question, so it turns the `error` control back off (as in the
  // Error story). Without this, the control would keep the group in error after an option is picked.
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <RadioButtonGroup
        {...args}
        onChange={(value, event) => {
          args.onChange?.(value, event)
          if (args.error) updateArgs({ error: false })
        }}
      />
    )
  },
} satisfies Meta<typeof RadioButtonGroup>

export default meta
type Story = StoryObj<typeof meta>

/** Figma gap = default (16px), error = false, with three unchecked RadioButton instances in its RadioButton Items
 * slot, as Figma draws it. Its test doesn't pick anything, so you can try `error` and the other controls on it. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Delivery' })
    await expect(getComputedStyle(group).rowGap).toBe('16px')
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).not.toBeChecked()
    // Every radio shares the group's generated name.
    const names = [...canvasElement.querySelectorAll('input[type=radio]')].map((i) => (i as HTMLInputElement).name)
    await expect(new Set(names).size).toBe(1)
  },
}

/** Code only: `defaultValue` picks an option at first. Picking another unpicks it, and `onChange` gets the picked
 * value. */
export const Picking: Story = {
  name: 'Picking an option',
  args: { defaultValue: 'standard' },
  tags: ['!test'],
}

/** Test for Picking, hidden from the sidebar and docs: opening Picking leaves it untouched. */
export const PickingTest: Story = {
  ...Picking,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const standard = canvas.getByRole('radio', { name: 'Standard delivery' })
    const express = canvas.getByRole('radio', { name: 'Express delivery' })
    await expect(standard).toBeChecked()
    await userEvent.click(canvas.getByText('Express delivery'))
    await expect(express).toBeChecked()
    await expect(standard).not.toBeChecked()
    await expect(args.onChange).toHaveBeenCalledWith('express', expect.anything())
  },
}

/** Code only: Tab moves to the selected option, the arrow keys move and pick, and Tab again leaves the group. */
export const Keyboard: Story = {
  render: (args) => (
    <>
      <RadioButtonGroup {...args} />
      <button type="button" style={{ marginTop: 'var(--keel-spacing-4x)' }}>
        Next
      </button>
    </>
  ),
  args: { defaultValue: 'express' },
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('radio', { name: 'Express delivery' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    const pickup = canvas.getByRole('radio', { name: 'Pick up in store' })
    await expect(pickup).toHaveFocus()
    await expect(pickup).toBeChecked()
    await expect(args.onChange).toHaveBeenLastCalledWith('pickup', expect.anything())
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Next' })).toHaveFocus()
  },
}

/** Code only: the group's `value` set from state, so the app decides what's selected. */
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('pickup')
    return (
      <>
        <RadioButtonGroup
          {...args}
          value={value}
          onChange={(next, event) => {
            setValue(next)
            args.onChange?.(next, event)
          }}
        />
        <p style={{ margin: 'var(--keel-spacing-4x) 0 0', font: 'inherit' }}>Selected: {value}</p>
      </>
    )
  },
  tags: ['!test'],
}

/** Test for Controlled, hidden from the sidebar and docs: opening Controlled leaves it untouched. */
export const ControlledTest: Story = {
  ...Controlled,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Pick up in store' })).toBeChecked()
    await userEvent.click(canvas.getByText('Standard delivery'))
    await expect(canvas.getByText('Selected: standard')).toBeInTheDocument()
    await expect(canvas.getByRole('radio', { name: 'Standard delivery' })).toBeChecked()
  },
}

/** Figma gap = custom, at the 6x (24px) Figma draws. Any spacing token works: pick one with `customGap`. */
export const CustomGap: Story = {
  name: 'Custom gap',
  args: { gap: 'custom', customGap: '6x' },
  tags: ['!test'],
}

/** Test for CustomGap, hidden from the sidebar and docs: opening CustomGap leaves it untouched. */
export const CustomGapTest: Story = {
  ...CustomGap,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('radiogroup')).rowGap).toBe('24px')
  },
}

/** Figma gap = custom, set to a tighter spacing variable (2x, 8px). */
export const CustomGapTight: Story = {
  name: 'Custom gap, tight',
  args: { gap: 'custom', customGap: '2x' },
  tags: ['!test'],
}

/** Test for CustomGapTight, hidden from the sidebar and docs: opening CustomGapTight leaves it untouched. */
export const CustomGapTightTest: Story = {
  ...CustomGapTight,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('radiogroup')).rowGap).toBe('8px')
  },
}

/** Code only: named by the question above it with `aria-labelledby`. Figma doesn't design the heading; this one
 * is plain text for the example. */
export const LabelledByHeading: Story = {
  name: 'Labelled by a heading',
  args: { 'aria-label': undefined, 'aria-labelledby': 'delivery-heading' },
  decorators: [
    (Story) => (
      <>
        <p id="delivery-heading" style={{ margin: '0 0 var(--keel-spacing-4x)', font: 'inherit' }}>
          How should we deliver your order?
        </p>
        <Story />
      </>
    ),
  ],
  tags: ['!test'],
}

/** Test for LabelledByHeading, hidden from the sidebar and docs: opening LabelledByHeading leaves it untouched. */
export const LabelledByHeadingTest: Story = {
  ...LabelledByHeading,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'How should we deliver your order?' })).toBeInTheDocument()
  },
}

/** Figma error = true: a required question left unanswered, so every option shows the error look. Try it: Tab in to
 * see the focus ring over the error look, then pick an option, which clears the error (the app sets `error` back to
 * false). Its test only checks the starting state, so the story stays in error until you pick. */
const ErrorRender: Story['render'] = function Render(args) {
  const [value, setValue] = useState<string>()
  return <RadioButtonGroup {...args} error={value === undefined} value={value} onChange={(next) => setValue(next)} />
}

export const ErrorState: Story = {
  name: 'Error',
  render: ErrorRender,
  tags: ['!test'],
}

/** Test for ErrorState, hidden from the sidebar and docs: opening ErrorState leaves it untouched. */
export const ErrorStateTest: Story = {
  ...ErrorState,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toHaveAttribute('aria-invalid', 'true')
  },
}

/** The Error story, tested: Tab focuses the first option without picking it, and it keeps the error look with the
 * focus ring (Figma State = focused, error = true). Picking an option then clears the error. */
export const ErrorThenPicked: Story = {
  name: 'Error, then picked',
  render: ErrorRender,
  tags: ['!test'],
}

/** Test for ErrorThenPicked, hidden from the sidebar and docs: opening ErrorThenPicked leaves it untouched. */
export const ErrorThenPickedTest: Story = {
  ...ErrorThenPicked,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const colour = (token: string) => {
      const probe = document.createElement('span')
      probe.style.color = `var(${token})`
      canvasElement.appendChild(probe)
      const value = getComputedStyle(probe).color
      probe.remove()
      return value
    }
    const radios = canvas.getAllByRole('radio')
    const circle = canvasElement.querySelector('.keel-radio-button__circle') as HTMLElement
    await userEvent.tab()
    await expect(radios[0]).toHaveFocus()
    await expect(radios[0]).not.toBeChecked()
    await expect(getComputedStyle(circle).borderTopColor).toBe(colour('--keel-color-border-danger'))
    await expect(getComputedStyle(circle).outlineStyle).toBe('solid')
    await userEvent.click(canvas.getByText('Express delivery'))
    await expect(canvas.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid')
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).not.toHaveAttribute('aria-invalid')
  },
}
