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
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Label').tagName).toBe('LABEL')
  },
}

/** Figma required = true: the required symbol (*) in text/warning. */
export const Required: Story = {
  args: { required: true },
  tags: ['!test'],
}

/** Test for Required, hidden from the sidebar and docs: opening Required leaves it untouched. */
export const RequiredTest: Story = {
  ...Required,
  tags: ['!dev', '!autodocs', '!manifest'],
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
  args: { label: 'Email address', htmlFor: 'label-story-email' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--keel-spacing-1x)' }}>
      <Label {...args} />
      <input id="label-story-email" type="email" />
    </div>
  ),
  tags: ['!manifest', '!test'],
}

/** Test for WithField, hidden from the sidebar and docs: opening WithField leaves it untouched. */
export const WithFieldTest: Story = {
  ...WithField,
  tags: ['!manifest', '!dev', '!autodocs'],
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole('textbox', { name: args.label })
    await userEvent.click(canvas.getByText(args.label))
    await expect(field).toHaveFocus()
  },
}
