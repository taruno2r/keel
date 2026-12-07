import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TextField } from './TextField'

const meta = {
  title: 'Components/TextField',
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
export const Default: Story = {}

/** Figma Populated = true: the field has a value. */
export const Populated: Story = {
  args: { defaultValue: 'Input Text' },
}

/** Figma description = true: helper text under the field. */
export const WithDescription: Story = {
  args: { label: 'Email address', description: 'We’ll only use this to send your receipt.' },
}

/** Figma Label required = true: the required symbol, and the field is marked as required. */
export const Required: Story = {
  args: { label: 'Full name', required: true },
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
}

/** Figma error = true with Populated = false: a required field left empty. */
export const ErrorEmpty: Story = {
  name: 'Error, empty',
  args: {
    label: 'Full name',
    required: true,
    error: 'Enter your full name.',
  },
}

/** Figma disabled = true: only the input is dimmed, the label keeps full opacity. */
export const Disabled: Story = {
  args: { disabled: true },
}

/** Figma showLabel = false: no visible label. Screen readers still announce “Search”. */
export const HiddenLabel: Story = {
  args: { label: 'Search', showLabel: false },
}
