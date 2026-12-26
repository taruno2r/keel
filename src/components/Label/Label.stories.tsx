import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { Label } from './Label'

const meta = {
  title: 'Components/Forms/Label',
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

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Label').tagName).toBe('LABEL')
  },
}

/** Figma required = true: the required symbol (*) in text/warning. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    // The * is visual only; screen readers hear the label text alone.
    const symbol = canvasElement.querySelector('.keel-label__required')!
    await expect(symbol).toHaveTextContent('*')
    await expect(symbol).toHaveAttribute('aria-hidden', 'true')
  },
}

/** Code only: `htmlFor` points the label at its field, so clicking the label focuses the field and the field is
 * named by it. Kept out of the manifest: the plain <input> is only here to test the link, and agents should pair a
label with a Keel field (TextField and TextArea already include one). */
export const WithField: Story = {
  tags: ['!manifest'],
  args: { label: 'Email address', htmlFor: 'label-story-email' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--keel-spacing-1x)' }}>
      <Label {...args} />
      <input id="label-story-email" type="email" />
    </div>
  ),
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole('textbox', { name: args.label })
    await userEvent.click(canvas.getByText(args.label))
    await expect(field).toHaveFocus()
  },
}
