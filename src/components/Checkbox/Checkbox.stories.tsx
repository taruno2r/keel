import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a checkbox to let people turn a single option on or off, like agreeing to the terms or choosing which ' +
          'emails to get. Each checkbox works on its own, so people can select any number of them; when only one ' +
          'option can be chosen, don’t use checkboxes. Write the `label` as the option itself, like “Email me about ' +
          'new features”. Use `indeterminate` on a “select all” checkbox when only some of the options under it are ' +
          'selected, and `error` when a required checkbox is left unchecked.',
      },
    },
  },
  // Figma's component is 328px wide; the checkbox fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 328 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Email me about new features',
    indeterminate: false,
    error: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    defaultChecked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

/** Figma State = default, checked = false. Clicking the label toggles the box. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Email me about new features' })
    await expect(checkbox).not.toBeChecked()
    await userEvent.click(canvas.getByText('Email me about new features'))
    await expect(checkbox).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(1)
    await userEvent.click(checkbox)
    await expect(checkbox).not.toBeChecked()
  },
}

/** Figma checked = true. */
export const Checked: Story = {
  args: { defaultChecked: true },
  tags: ['!test'],
}

/** Test for Checked, hidden from the sidebar and docs: opening Checked leaves it untouched. */
export const CheckedTest: Story = {
  ...Checked,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeChecked()
  },
}

/** Figma checked = true, indeterminate = true: a dash, announced as “mixed”. */
export const Indeterminate: Story = {
  args: { label: 'Select all', defaultChecked: true, indeterminate: true },
  tags: ['!test'],
}

/** Test for Indeterminate, hidden from the sidebar and docs: opening Indeterminate leaves it untouched. */
export const IndeterminateTest: Story = {
  ...Indeterminate,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBePartiallyChecked()
  },
}

/** Figma error = true, checked = false. Hover keeps the error look, as in Figma. */
export const ErrorState: Story = {
  name: 'Error',
  args: { label: 'I agree to the terms', error: true },
  tags: ['!test'],
}

/** Test for ErrorState, hidden from the sidebar and docs: opening ErrorState leaves it untouched. */
export const ErrorStateTest: Story = {
  ...ErrorState,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true')
  },
}

/** Code only: Figma draws error only unchecked, because checking the box answers it. If `error` is still set, a
 * checked box keeps its normal checked look (it stays `aria-invalid`). */
export const ErrorChecked: Story = {
  name: 'Error, checked',
  args: { label: 'I agree to the terms', error: true, defaultChecked: true },
}

/** Figma disabled = true: only the box is dimmed, and it can't be changed. */
export const Disabled: Story = {
  args: { disabled: true },
  tags: ['!test'],
}

/** Test for Disabled, hidden from the sidebar and docs: opening Disabled leaves it untouched. */
export const DisabledTest: Story = {
  ...Disabled,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox')
    await expect(checkbox).toBeDisabled()
    await userEvent.click(canvas.getByText('Email me about new features'))
    await expect(checkbox).not.toBeChecked()
  },
}

/** Figma disabled = true, checked = true. */
export const DisabledChecked: Story = {
  name: 'Disabled, checked',
  args: { disabled: true, defaultChecked: true },
}

/** Code only: a long label wraps under itself, and the box stays next to its first line. */
export const LongLabel: Story = {
  args: {
    label: 'Send me a weekly summary of everything that changed in the projects I follow, including comments',
  },
}

/** Keyboard: Tab shows the focus ring (Figma State = focused), and Space toggles the box. */
export const Keyboard: Story = {
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox')
    await userEvent.tab()
    await expect(checkbox).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()
  },
}

/** A “select all” checkbox: indeterminate while only some options are selected. */
export const SelectAll: Story = {
  render: function SelectAllStory() {
    const options = ['Comments', 'Mentions', 'Weekly summary']
    const [selected, setSelected] = useState<string[]>(['Comments'])
    const all = selected.length === options.length
    const some = selected.length > 0 && !all
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)' }}>
        <Checkbox
          label="All notifications"
          checked={all}
          indeterminate={some}
          onChange={() => setSelected(all ? [] : options)}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)', paddingLeft: 'var(--keel-spacing-8x)' }}>
          {options.map((o) => (
            <Checkbox
              key={o}
              label={o}
              checked={selected.includes(o)}
              onChange={(e) => setSelected((s) => (e.target.checked ? [...s, o] : s.filter((x) => x !== o)))}
            />
          ))}
        </div>
      </div>
    )
  },
  tags: ['!test'],
}

/** Test for SelectAll, hidden from the sidebar and docs: opening SelectAll leaves it untouched. */
export const SelectAllTest: Story = {
  ...SelectAll,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const all = canvas.getByRole('checkbox', { name: 'All notifications' })
    await expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    await expect(all).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'Mentions' })).toBeChecked()
    await userEvent.click(all)
    await expect(all).not.toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'Comments' })).not.toBeChecked()
  },
}

/** Every drawn Figma variant of the box: unchecked, checked and indeterminate, error (unchecked only), and disabled.
 * Hover, press or Tab to each to see Figma's hover, active and focused variants. */
export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 'var(--keel-spacing-4x)' }}>
      <Checkbox label="Off" />
      <Checkbox label="On" defaultChecked />
      <Checkbox label="Mixed" defaultChecked indeterminate />
      <Checkbox label="Error" error />
      <span />
      <span />
      <Checkbox label="Off" disabled />
      <Checkbox label="On" disabled defaultChecked />
      <Checkbox label="Mixed" disabled defaultChecked indeterminate />
    </div>
  ),
}
