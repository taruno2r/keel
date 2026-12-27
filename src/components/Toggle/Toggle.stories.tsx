import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Label } from '../Label'
import { Toggle } from './Toggle'

const meta = {
  title: 'Components/Forms/Toggle',
  component: Toggle,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a toggle to turn a single setting on or off when the change takes effect straight away, like turning on ' +
          'notifications. For a choice that’s only saved when a form is submitted, use a checkbox instead. Always put a ' +
          'label next to it that names the setting, like “Email notifications”, and point the label at the toggle ' +
          '(`<Label htmlFor>`), so clicking the label works and screen readers read it.',
      },
    },
  },
  args: { 'aria-label': 'Email notifications', disabled: false, onChange: fn() },
  argTypes: {
    checked: { control: 'boolean' },
    defaultChecked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

/** Figma checked = false, State = default. Clicking it turns it on, and again turns it off. Hover or press it for
 * Figma's hover and active looks. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole('switch', { name: 'Email notifications' })
    await expect(toggle).not.toBeChecked()
    await userEvent.click(toggle)
    await expect(toggle).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledTimes(1)
    await userEvent.click(toggle)
    await expect(toggle).not.toBeChecked()
  },
}

/** Figma checked = true: surface/accent, knob on the right in element/on-accent. */
export const On: Story = {
  args: { defaultChecked: true },
  tags: ['!test'],
}

/** Test for On, hidden from the sidebar and docs: opening On leaves it untouched. */
export const OnTest: Story = {
  ...On,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch')).toBeChecked()
  },
}

/** Figma disabled = true, checked = false: the whole toggle at the interactive/disabled opacity; it can't be changed. */
export const Disabled: Story = {
  args: { disabled: true },
  tags: ['!test'],
}

/** Test for Disabled, hidden from the sidebar and docs: opening Disabled leaves it untouched. */
export const DisabledTest: Story = {
  ...Disabled,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole('switch')
    await expect(toggle).toBeDisabled()
    await userEvent.click(toggle)
    await expect(toggle).not.toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** Figma disabled = true, checked = true. */
export const DisabledOn: Story = {
  name: 'Disabled, on',
  args: { disabled: true, defaultChecked: true },
}

/** Keyboard: Tab shows the focus ring (Figma State = focused), and Space turns it on or off. */
export const Keyboard: Story = {
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('switch')
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(toggle).toBeChecked()
  },
}

/** Code only: named by a visible Label pointing at the toggle's `id`. Clicking the label turns it on too. Figma
 * leaves the label to the designer. */
export const WithALabel: Story = {
  name: 'With a label',
  args: { 'aria-label': undefined, id: 'email-notifications' },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-3x)' }}>
      <Toggle {...args} />
      <Label htmlFor="email-notifications" label="Email notifications" />
    </div>
  ),
  tags: ['!test'],
}

/** Test for WithALabel, hidden from the sidebar and docs: opening WithALabel leaves it untouched. */
export const WithALabelTest: Story = {
  ...WithALabel,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('switch', { name: 'Email notifications' })
    await userEvent.click(canvas.getByText('Email notifications'))
    await expect(toggle).toBeChecked()
  },
}

/** Every drawn Figma variant side by side (hover, press and focus are browser states: try them). */
export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', gap: 'var(--keel-spacing-4x)', justifyContent: 'start' }}>
      <Toggle aria-label="Off" />
      <Toggle aria-label="On" defaultChecked />
      <Toggle aria-label="Disabled, off" disabled />
      <Toggle aria-label="Disabled, on" disabled defaultChecked />
    </div>
  ),
}
