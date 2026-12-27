import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { TextField } from './TextField'

const meta = {
  title: 'Components/Forms/TextField',
  component: TextField,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a text field to let people enter a short piece of text on one line, like a name, an email address or a ' +
          'search term. Always give it a clear label. Use `description` for a hint about the format, and `error` to ' +
          'explain what’s wrong and how to fix it.',
      },
    },
  },
  // Figma's component is 328px wide; the field fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 328 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Label',
    showLabel: true,
    required: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    showLabel: { control: 'boolean' },
    required: { control: 'boolean' },
    description: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    defaultValue: { control: 'text' },
  },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

/** Figma State = default, error = false, disabled = false, with Populated = false. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement, args }) => {
    const field = canvas.getByRole('textbox', { name: 'Label' })
    // Clicking the label focuses the field.
    await userEvent.click(canvas.getByText('Label'))
    await expect(field).toHaveFocus()
    await userEvent.type(field, 'name@example.com')
    await expect(field).toHaveValue('name@example.com')
    await expect(args.onChange).toHaveBeenCalledTimes(16)
    // So does a click on the box around it, outside the control itself.
    field.blur()
    await userEvent.click(canvasElement.querySelector('.keel-text-field__input')!)
    await expect(field).toHaveFocus()
    await expect(field).not.toHaveAttribute('aria-invalid')
    await expect(field).not.toHaveAttribute('aria-describedby')
  },
}

/** Figma Populated = true: the field has a value. */
export const Populated: Story = {
  args: { defaultValue: 'Input Text' },
}

/** Figma description = true: helper text under the field. */
export const WithDescription: Story = {
  args: { label: 'Email address', description: 'We’ll only use this to send your receipt.' },
  tags: ['!test'],
}

/** Test for WithDescription, hidden from the sidebar and docs: opening WithDescription leaves it untouched. */
export const WithDescriptionTest: Story = {
  ...WithDescription,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('textbox')).toHaveAccessibleDescription(args.description!)
  },
}

/** Figma Label required = true: the required symbol, and the field is marked as required. */
export const Required: Story = {
  args: { label: 'Full name', required: true },
  tags: ['!test'],
}

/** Test for Required, hidden from the sidebar and docs: opening Required leaves it untouched. */
export const RequiredTest: Story = {
  ...Required,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    // The * is hidden from screen readers: the name is the label alone, and the field itself is required.
    const field = canvas.getByRole('textbox', { name: args.label })
    await expect(field).toBeRequired()
  },
}

/** Figma error = true, with its errorText. The description stays, under the error message. Hover, press or
 * focus the field to see Figma's error + hover, active and focused variants. */
export const ErrorState: Story = {
  name: 'Error',
  args: {
    label: 'Email address',
    defaultValue: 'name@example',
    description: 'We’ll only use this to send your receipt.',
    error: 'Enter an email address like name@example.com.',
  },
  tags: ['!test'],
}

/** Test for ErrorState, hidden from the sidebar and docs: opening ErrorState leaves it untouched. */
export const ErrorStateTest: Story = {
  ...ErrorState,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole('textbox', { name: args.label })
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    // The error is read first, then the description, the same order as on screen.
    await expect(field).toHaveAccessibleDescription(`${args.error} ${args.description}`)
  },
}

/** Figma error = true with Populated = false: a required field left empty. */
export const ErrorEmpty: Story = {
  name: 'Error, empty',
  args: {
    label: 'Full name',
    required: true,
    error: 'Enter your full name.',
  },
  tags: ['!test'],
}

/** Test for ErrorEmpty, hidden from the sidebar and docs: opening ErrorEmpty leaves it untouched. */
export const ErrorEmptyTest: Story = {
  ...ErrorEmpty,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole('textbox', { name: args.label })
    await expect(field).toBeRequired()
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(field).toHaveAccessibleDescription(args.error!)
  },
}

/** Figma disabled = true: only the input is dimmed, the label keeps full opacity. */
export const Disabled: Story = {
  args: { disabled: true },
  tags: ['!test'],
}

/** Test for Disabled, hidden from the sidebar and docs: opening Disabled leaves it untouched. */
export const DisabledTest: Story = {
  ...Disabled,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement, args }) => {
    const field = canvas.getByRole('textbox')
    await expect(field).toBeDisabled()
    await userEvent.click(canvasElement.querySelector('.keel-text-field__input')!)
    await expect(field).not.toHaveFocus()
    await userEvent.type(field, 'x')
    await expect(field).toHaveValue('')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** Figma showLabel = false: no visible label. Screen readers still announce “Search”. */
export const HiddenLabel: Story = {
  args: { label: 'Search', showLabel: false },
  tags: ['!test'],
}

/** Test for HiddenLabel, hidden from the sidebar and docs: opening HiddenLabel leaves it untouched. */
export const HiddenLabelTest: Story = {
  ...HiddenLabel,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    // No visible label, but the field still has its accessible name.
    await expect(canvas.queryByText(args.label)).toBeNull()
    await expect(canvas.getByRole('textbox', { name: args.label })).toBeInTheDocument()
  },
}
