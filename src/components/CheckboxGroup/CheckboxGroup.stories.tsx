import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { Checkbox } from '../Checkbox'
import { CheckboxGroup } from './CheckboxGroup'

const meta = {
  title: 'Components/CheckboxGroup',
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
        <Checkbox label="Comments" defaultChecked />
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
  },
} satisfies Meta<typeof CheckboxGroup>

export default meta
type Story = StoryObj<typeof meta>

/** Figma gap = default (16px), with three Checkbox instances in its Checkbox Items slot. Each one toggles on its own. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const group = canvasElement.querySelector('.keel-checkbox-group') as HTMLElement
    await expect(getComputedStyle(group).rowGap).toBe('16px')
    await expect(canvas.getByRole('group', { name: 'Notifications' })).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Mentions' }))
    await expect(canvas.getByRole('checkbox', { name: 'Mentions' })).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'Comments' })).toBeChecked()
  },
}

/** Figma gap = custom, at the 6x (24px) Figma draws. Any spacing token works: pick one with `customGap`. */
export const CustomGap: Story = {
  name: 'Custom gap',
  args: { gap: 'custom', customGap: '6x' },
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('.keel-checkbox-group') as HTMLElement
    await expect(getComputedStyle(group).rowGap).toBe('24px')
  },
}

/** Figma gap = custom, set to a tighter spacing variable (2x, 8px). */
export const CustomGapTight: Story = {
  name: 'Custom gap, tight',
  args: { gap: 'custom', customGap: '2x' },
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
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'What should we email you about?' })).toBeInTheDocument()
  },
}

/** A group with an error on each checkbox, like when at least one option has to be chosen. */
export const ErrorState: Story = {
  name: 'Error',
  args: {
    children: (
      <>
        <Checkbox label="Comments" error />
        <Checkbox label="Mentions" error />
        <Checkbox label="Weekly summary" error />
      </>
    ),
  },
}
