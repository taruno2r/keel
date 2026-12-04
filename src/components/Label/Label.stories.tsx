import type { Meta, StoryObj } from '@storybook/react-vite'
import { Label } from './Label'

const meta = {
  title: 'Components/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a label to name a form field, like a text field. Keep it short and specific, and use `required` to mark ' +
          'fields people must fill in. Point it at its field with `htmlFor` so that clicking the label focuses the field.',
      },
    },
  },
  args: {
    label: 'Label',
    required: false,
  },
  argTypes: {
    label: { control: 'text' },
    required: { control: 'boolean' },
  },
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Figma required = true: the required symbol (*) in text/warning. */
export const Required: Story = {
  args: { required: true },
}
