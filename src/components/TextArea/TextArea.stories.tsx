import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { TextArea } from './TextArea'

const meta = {
  title: 'Components/Forms/TextArea',
  component: TextArea,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a text area to let people enter longer text over several lines, like a comment, a message or a ' +
          'description. For a single line, like a name or an email address, use a text field. Always give it a clear ' +
          'label. Use `description` for a hint, and `error` to explain what’s wrong and how to fix it.',
      },
    },
  },
  // Figma's component is 328px wide; the text area fills its container, so show it at that width.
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
} satisfies Meta<typeof TextArea>

export default meta
type Story = StoryObj<typeof meta>

const longText =
  'The parcel arrived two days late and the box was damaged on one corner. The items inside were fine, but the ' +
  'packing slip was missing, so I wasn’t sure the order was complete. Could you send a copy of the invoice and ' +
  'confirm whether the second item is still on its way? Thanks for your help.'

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
    await userEvent.type(field, 'Arrived late.')
    await expect(field).toHaveValue('Arrived late.')
    await expect(args.onChange).toHaveBeenCalledTimes(13)
    // So does a click on the box around it, outside the control itself.
    field.blur()
    await userEvent.click(canvasElement.querySelector('.keel-text-area__input')!)
    await expect(field).toHaveFocus()
    await expect(field).not.toHaveAttribute('aria-invalid')
    await expect(field).not.toHaveAttribute('aria-describedby')
  },
}

/** Figma Populated = true: the text area has a value. Long text wraps and scrolls inside the box. */
export const Populated: Story = {
  args: { label: 'Message', defaultValue: longText },
}

/** Figma description = true: helper text under the text area. */
export const WithDescription: Story = {
  args: { label: 'Feedback', description: 'Tell us what worked and what didn’t.' },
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

/** Figma Label required = true: the required symbol, and the text area is marked as required. */
export const Required: Story = {
  args: { label: 'Reason for return', required: true },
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
 * focus the text area to see Figma's error + hover, active and focused variants. */
export const ErrorState: Story = {
  name: 'Error',
  args: {
    label: 'Reason for return',
    defaultValue: 'Broken',
    description: 'Tell us what happened so we can fix it.',
    error: 'Add a few more details, at least 20 characters.',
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

/** Figma error = true with Populated = false: a required text area left empty. */
export const ErrorEmpty: Story = {
  name: 'Error, empty',
  args: {
    label: 'Reason for return',
    required: true,
    error: 'Enter a reason for the return.',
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

/** Figma disabled = true: only the box is dimmed, the label keeps full opacity. */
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
    await userEvent.click(canvasElement.querySelector('.keel-text-area__input')!)
    await expect(field).not.toHaveFocus()
    await userEvent.type(field, 'x')
    await expect(field).toHaveValue('')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

/** Figma showLabel = false: no visible label. Screen readers still announce “Comment”. */
export const HiddenLabel: Story = {
  args: { label: 'Comment', showLabel: false },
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
