import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { RadioButton } from './RadioButton'

const meta = {
  title: 'Components/Forms/RadioButton',
  component: RadioButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use radio buttons to let people choose exactly one option from a short list, like a delivery speed. Put ' +
          'them in a `RadioButtonGroup`, so only one can be selected at a time. When people can choose any number of ' +
          'options, use checkboxes instead. Write the `label` as the option itself, like “Standard delivery”. When a ' +
          'required question is left unanswered, set `error` on the group, and clear it once an option is picked.',
      },
    },
  },
  // Figma's component is 328px wide; the radio button fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 328 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Standard delivery',
    value: 'standard',
    error: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    checked: { control: 'boolean' },
    defaultChecked: { control: 'boolean' },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof RadioButton>

export default meta
type Story = StoryObj<typeof meta>

/** Figma State = default, checked = false. Clicking the label picks it; clicking again leaves it picked. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const radio = canvas.getByRole('radio', { name: 'Standard delivery' })
    await expect(radio).not.toBeChecked()
    await userEvent.click(canvas.getByText('Standard delivery'))
    await expect(radio).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(1)
    await userEvent.click(radio)
    await expect(radio).toBeChecked()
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
    await expect(canvas.getByRole('radio')).toBeChecked()
  },
}

/** Figma error = true, checked = false: a light danger fill and a danger ring, marked invalid for screen readers. */
export const ErrorState: Story = {
  name: 'Error',
  args: { error: true },
  tags: ['!test'],
}

/** Test for ErrorState, hidden from the sidebar and docs: opening ErrorState leaves it untouched. */
export const ErrorStateTest: Story = {
  ...ErrorState,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('radio')).toHaveAttribute('aria-invalid', 'true')
    // The ring is border/danger: resolve the token on a probe element and compare.
    const probe = document.createElement('span')
    probe.style.color = 'var(--keel-color-border-danger)'
    canvasElement.appendChild(probe)
    const danger = getComputedStyle(probe).color
    probe.remove()
    probe.style.color = 'var(--keel-color-surface-danger-subtle)'
    canvasElement.appendChild(probe)
    const dangerSubtle = getComputedStyle(probe).color
    probe.remove()
    const circle = canvasElement.querySelector('.keel-radio-button__circle') as HTMLElement
    await expect(getComputedStyle(circle).borderTopColor).toBe(danger)
    await expect(getComputedStyle(circle).backgroundColor).toBe(dangerSubtle)
  },
}

/** Code only: Figma doesn't draw error with checked = true, because picking an option ends the error. If
 * `error` is still set, a checked radio button keeps its normal checked look. */
export const ErrorChecked: Story = {
  name: 'Error, checked',
  args: { error: true, defaultChecked: true },
}

/** Figma disabled = true: the circle at the interactive/disabled opacity; it can't be focused or picked. */
export const Disabled: Story = {
  args: { disabled: true },
  tags: ['!test'],
}

/** Test for Disabled, hidden from the sidebar and docs: opening Disabled leaves it untouched. */
export const DisabledTest: Story = {
  ...Disabled,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const radio = canvas.getByRole('radio')
    await expect(radio).toBeDisabled()
    await userEvent.click(canvas.getByText('Standard delivery'))
    await expect(radio).not.toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** Figma disabled = true, checked = true. */
export const DisabledChecked: Story = {
  name: 'Disabled, checked',
  args: { disabled: true, defaultChecked: true },
}

/** A long label wraps under itself; the circle stays next to its first line. */
export const LongLabel: Story = {
  args: { label: 'Standard delivery, 3 to 5 working days, free on orders over the minimum amount' },
}

/** Every drawn Figma variant side by side (hover, press and focus are browser states: try them). */
export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--keel-spacing-4x)' }}>
      <RadioButton name="v1" value="a" label="Unchecked" />
      <RadioButton name="v2" value="a" label="Checked" defaultChecked />
      <RadioButton name="v3" value="a" label="Error" error />
      <RadioButton name="v4" value="a" label="Disabled" disabled />
      <RadioButton name="v5" value="a" label="Disabled, checked" disabled defaultChecked />
    </div>
  ),
}
