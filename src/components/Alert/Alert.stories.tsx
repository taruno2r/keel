import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Alert, type AlertProps } from './Alert'

const meta = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use an alert to show an important message on the page that stays until the situation changes, like a form ' +
          'that couldn’t be submitted or an account that needs attention. Use Success, Warning or Danger to show the ' +
          'kind of message, and Default for neutral information. Keep the title short and put any detail in the ' +
          'description. People can’t dismiss an alert; for a brief confirmation of something people just did, use a ' +
          'toast instead.',
      },
    },
  },
  // Figma's component is 320px wide; the alert fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'Alert title',
    variant: 'default',
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    variant: { control: 'select', options: ['default', 'success', 'warning', 'danger'] },
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

/** The role each variant gets: warning and danger interrupt (alert), default and success wait (status). Play tests
 * read it from the args, so they still pass after a control is changed. */
const roleFor = (variant: AlertProps['variant']) =>
  variant === 'warning' || variant === 'danger' ? 'alert' : 'status'

/** Figma variant = default: the info icon, neutral colours, announced politely (status). */
export const Default: Story = {
  args: { title: 'Your trial ends in 3 days' },
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement, args }) => {
    await expect(canvas.getByRole(roleFor(args.variant))).toHaveTextContent(args.title)
    await expect(canvasElement.querySelector('.keel-icon')).toHaveAttribute('aria-hidden', 'true')
    // Figma's height with one line of title and no description (close to, so browser zoom doesn't break it).
    if (!args.description) await expect(canvasElement.querySelector('.keel-alert')!.getBoundingClientRect().height).toBeCloseTo(56, 0)
  },
}

/** Figma variant = success: the circle-check icon, announced politely (status). */
export const Success: Story = {
  args: { variant: 'success', title: 'Your payment method is verified' },
  tags: ['!test'],
}

/** Test for Success, hidden from the sidebar and docs: opening Success leaves it untouched. */
export const SuccessTest: Story = {
  ...Success,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole(roleFor(args.variant))).toHaveTextContent(args.title)
  },
}

/** Figma variant = warning: the circle-alert icon, read out right away (alert). */
export const Warning: Story = {
  args: { variant: 'warning', title: 'Your storage is almost full' },
  tags: ['!test'],
}

/** Test for Warning, hidden from the sidebar and docs: opening Warning leaves it untouched. */
export const WarningTest: Story = {
  ...Warning,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole(roleFor(args.variant))).toHaveTextContent(args.title)
  },
}

/** Figma variant = danger: the triangle-alert icon, read out right away (alert). */
export const Danger: Story = {
  args: { variant: 'danger', title: 'We couldn’t save your changes' },
  tags: ['!test'],
}

/** Test for Danger, hidden from the sidebar and docs: opening Danger leaves it untouched. */
export const DangerTest: Story = {
  ...Danger,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole(roleFor(args.variant))).toHaveTextContent(args.title)
  },
}

/** Figma description = true: detail under the title, in Typography/Body/Small. */
export const WithDescription: Story = {
  name: 'With description',
  args: {
    variant: 'danger',
    title: 'We couldn’t save your changes',
    description: 'Check your connection, then try again.',
  },
  tags: ['!test'],
}

/** Test for WithDescription, hidden from the sidebar and docs: opening WithDescription leaves it untouched. */
export const WithDescriptionTest: Story = {
  ...WithDescription,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole(roleFor(args.variant))).toHaveTextContent(args.description!)
  },
}

/** Every Figma variant, with a description. */
export const AllVariants: Story = {
  name: 'All variants',
  args: { description: 'Alert description' },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)' }}>
      <Alert {...args} variant="default" />
      <Alert {...args} variant="success" />
      <Alert {...args} variant="warning" />
      <Alert {...args} variant="danger" />
    </div>
  ),
}

/** Figma truncation: the title is one line and the description up to two; longer text ends in “…”. */
export const LongText: Story = {
  name: 'Long text',
  args: {
    variant: 'warning',
    title: 'Your storage is almost full and new uploads will stop soon',
    description:
      'You’ve used 95% of your 10 GB. Delete files you no longer need or upgrade your plan to keep uploading photos, ' +
      'videos and documents without interruption.',
  },
  tags: ['!test'],
}

/** Test for LongText, hidden from the sidebar and docs: opening LongText leaves it untouched. */
export const LongTextTest: Story = {
  ...LongText,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvasElement }) => {
    const title = canvasElement.querySelector('.keel-alert__title')!
    const description = canvasElement.querySelector('.keel-alert__description')!
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    // Two lines of Typography/Body/Small (20px line height).
    await expect(description.getBoundingClientRect().height).toBe(40)
  },
}
