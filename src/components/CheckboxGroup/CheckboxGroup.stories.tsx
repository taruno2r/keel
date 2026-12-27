import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent } from 'storybook/test'
import { Checkbox } from '../Checkbox'
import { CheckboxGroup } from './CheckboxGroup'

const meta = {
  title: 'Components/Forms/CheckboxGroup',
  component: CheckboxGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a checkbox group to stack related checkboxes that answer one question, like which notifications to ' +
          'get. People can select any number of the checkboxes in it. Figma has no heading for the group, so name it ' +
          'for screen readers: point `aria-labelledby` at the heading or question above it, or give it an `aria-label`. ' +
          'Set `error` when at least one option has to be chosen and none is, and clear it once one is. ' +
          'Keep the default `gap`; use `custom` with a `customGap` only when the layout needs tighter or looser spacing.',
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
    'aria-label': 'Notifications',
    children: (
      <>
        <Checkbox label="Comments" />
        <Checkbox label="Mentions" />
        <Checkbox label="Weekly summary" />
      </>
    ),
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
  },
  // Like an app: checking a box answers the question, so it turns the `error` control back off (as in the Error
  // story). Without this, the control would keep the group in error after a box is checked.
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <CheckboxGroup
        {...args}
        onChange={(event) => {
          args.onChange?.(event)
          if (args.error && (event.target as HTMLInputElement).checked) updateArgs({ error: false })
        }}
      />
    )
  },
} satisfies Meta<typeof CheckboxGroup>

export default meta
type Story = StoryObj<typeof meta>

/** Figma gap = default (16px), error = false, with three unchecked Checkbox instances in its Checkbox Items slot, as
 * Figma draws it. Its test doesn't check anything, so you can try `error` and the other controls on it. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const group = canvasElement.querySelector('.keel-checkbox-group') as HTMLElement
    await expect(getComputedStyle(group).rowGap).toBe('16px')
    await expect(canvas.getByRole('group', { name: 'Notifications' })).toBeInTheDocument()
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).not.toBeChecked()
  },
}

/** Code only: each checkbox in the group toggles on its own, so any number can be checked. */
export const Checking: Story = {
  name: 'Checking options',
  tags: ['!test'],
}

/** Test for Checking, hidden from the sidebar and docs: opening Checking leaves it untouched. */
export const CheckingTest: Story = {
  ...Checking,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText('Comments'))
    await userEvent.click(canvas.getByText('Mentions'))
    await expect(canvas.getByRole('checkbox', { name: 'Comments' })).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'Mentions' })).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'Weekly summary' })).not.toBeChecked()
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
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('.keel-checkbox-group') as HTMLElement
    await expect(getComputedStyle(group).rowGap).toBe('24px')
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
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('.keel-checkbox-group') as HTMLElement
    await expect(getComputedStyle(group).rowGap).toBe('8px')
  },
}

/** Code only: named by the question above it with `aria-labelledby`. Figma doesn't design the heading; this one
 * is plain text for the example. */
export const LabelledByHeading: Story = {
  name: 'Labelled by a heading',
  args: { 'aria-label': undefined, 'aria-labelledby': 'notify-heading' },
  decorators: [
    (Story) => (
      <>
        <p id="notify-heading" style={{ margin: '0 0 var(--keel-spacing-4x)', font: 'inherit' }}>
          What should we email you about?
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
    await expect(canvas.getByRole('group', { name: 'What should we email you about?' })).toBeInTheDocument()
  },
}

const errorArgs = {
  children: (
    <>
      <Checkbox label="Comments" />
      <Checkbox label="Mentions" />
      <Checkbox label="Weekly summary" />
    </>
  ),
}

/** Figma error = true, like when at least one option has to be chosen: every checkbox in the group shows the error
 * look. Try it: Tab in to see the focus ring over the error look, then check a box, which clears the error (the app
 * sets `error` back to false; a checked box never shows the error look). Its test only checks the starting state, so
 * the story stays in error until you check one. */
const ErrorRender: Story['render'] = function Render(args) {
  const [picked, setPicked] = useState(0)
  return (
    <CheckboxGroup
      {...args}
      error={picked === 0}
      onChange={(event) => {
        const target = event.target as HTMLInputElement
        setPicked((n) => n + (target.checked ? 1 : -1))
      }}
    />
  )
}

export const ErrorState: Story = {
  name: 'Error',
  args: errorArgs,
  render: ErrorRender,
  tags: ['!test'],
}

/** Test for ErrorState, hidden from the sidebar and docs: opening ErrorState leaves it untouched. */
export const ErrorStateTest: Story = {
  ...ErrorState,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).toHaveAttribute('aria-invalid', 'true')
  },
}

/** The Error story, tested: Tab focuses the first box, which keeps the error look with the focus ring (Figma
 * State = focused, error = true). Checking a box then clears the error. */
export const ErrorThenChecked: Story = {
  name: 'Error, then checked',
  args: errorArgs,
  render: ErrorRender,
  tags: ['!test'],
}

/** Test for ErrorThenChecked, hidden from the sidebar and docs: opening ErrorThenChecked leaves it untouched. */
export const ErrorThenCheckedTest: Story = {
  ...ErrorThenChecked,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--keel-color-border-danger)'
    canvasElement.appendChild(probe)
    const danger = getComputedStyle(probe).color
    probe.remove()
    const box = canvasElement.querySelector('.keel-checkbox__box') as HTMLElement
    await userEvent.tab()
    await expect(canvas.getByRole('checkbox', { name: 'Comments' })).toHaveFocus()
    await expect(getComputedStyle(box).borderTopColor).toBe(danger)
    await expect(getComputedStyle(box).outlineStyle).toBe('solid')
    await userEvent.click(canvas.getByText('Mentions'))
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).not.toHaveAttribute('aria-invalid')
  },
}
