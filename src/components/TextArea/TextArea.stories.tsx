import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TextArea } from './TextArea'

const meta = {
  title: 'Components/TextArea',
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
export const Default: Story = {}

/** Figma Populated = true: the text area has a value. Long text wraps and scrolls inside the box. */
export const Populated: Story = {
  args: { label: 'Message', defaultValue: longText },
}

/** Figma description = true: helper text under the text area. */
export const WithDescription: Story = {
  args: { label: 'Feedback', description: 'Tell us what worked and what didn’t.' },
}

/** Figma Label required = true: the required symbol, and the text area is marked as required. */
export const Required: Story = {
  args: { label: 'Reason for return', required: true },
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
}

/** Figma error = true with Populated = false: a required text area left empty. */
export const ErrorEmpty: Story = {
  name: 'Error, empty',
  args: {
    label: 'Reason for return',
    required: true,
    error: 'Enter a reason for the return.',
  },
}

/** Figma disabled = true: only the box is dimmed, the label keeps full opacity. */
export const Disabled: Story = {
  args: { disabled: true },
}

/** Figma showLabel = false: no visible label. Screen readers still announce “Comment”. */
export const HiddenLabel: Story = {
  args: { label: 'Comment', showLabel: false },
}
