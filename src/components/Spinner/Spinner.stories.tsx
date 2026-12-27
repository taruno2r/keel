import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Spinner } from './Spinner'

const meta = {
  title: 'Components/Feedback/Spinner',
  component: Spinner,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a spinner to show that something is loading or being processed when you can’t tell how long it will ' +
          'take, like fetching results or saving a form. When the wait has a known length, show progress instead. ' +
          'Put a short message next to it when the reason for waiting isn’t obvious, and keep it in place only while ' +
          'the work is going on.',
      },
    },
  },
  args: {
    size: 48,
    label: 'Loading',
  },
  argTypes: {
    size: { control: { type: 'number', min: 12, step: 1 } },
    color: { control: 'text' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

/** Figma Spinner: 48×48px, icon/default, turning once a second (linear, per the Figma annotation). */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole('status')
    await expect(status).toHaveTextContent('Loading')
    const spinner = canvasElement.querySelector('.keel-spinner')!
    await expect(spinner.getBoundingClientRect().width).toBe(48)
    await expect(spinner.getBoundingClientRect().height).toBe(48)
    const ring = canvasElement.querySelector('.keel-spinner__ring')!
    await expect(getComputedStyle(ring).animationTimingFunction).toBe('linear')
  },
}

/** Code only: any size in px (in Figma, resize the instance). Width and height stay equal. */
export const CustomSize: Story = {
  name: 'Custom size',
  args: { size: 24 },
  tags: ['!test'],
}

/** Test for CustomSize, hidden from the sidebar and docs: opening CustomSize leaves it untouched. */
export const CustomSizeTest: Story = {
  ...CustomSize,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.keel-spinner')!.getBoundingClientRect()
    await expect([box.width, box.height]).toEqual([24, 24])
  },
}

/** Code only: sizes below 12px are drawn at 12px, the smallest Icon size. */
export const MinimumSize: Story = {
  name: 'Minimum size',
  args: { size: 4 },
  tags: ['!test'],
}

/** Test for MinimumSize, hidden from the sidebar and docs: opening MinimumSize leaves it untouched. */
export const MinimumSizeTest: Story = {
  ...MinimumSize,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.keel-spinner')!.getBoundingClientRect()
    await expect([box.width, box.height]).toEqual([12, 12])
  },
}

/** Code only: a spinner with a visible message. `label=""` hides the spinner from screen readers, so the message
 * isn't announced twice; the message itself is the status. */
export const WithMessage: Story = {
  name: 'With message',
  args: { size: 20, label: '' },
  render: (args) => (
    <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-2x)' }}>
      <Spinner {...args} />
      <span>Saving changes…</span>
    </div>
  ),
  tags: ['!test'],
}

/** Test for WithMessage, hidden from the sidebar and docs: opening WithMessage leaves it untouched. */
export const WithMessageTest: Story = {
  ...WithMessage,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Saving changes…')
    await expect(canvasElement.querySelector('.keel-spinner')).toHaveAttribute('aria-hidden', 'true')
  },
}

/** Code only: `color` for a spinner inside another component, here icon/on-accent on an accent surface. */
export const CustomColor: Story = {
  name: 'Custom color',
  args: { size: 20, color: 'var(--keel-color-icon-on-accent)' },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'inline-flex',
          padding: 'var(--keel-spacing-3x)',
          borderRadius: 'var(--keel-border-radius-lg)',
          background: 'var(--keel-color-surface-accent)',
        }}
      >
        <Story />
      </div>
    ),
  ],
  tags: ['!test'],
}

/** Test for CustomColor, hidden from the sidebar and docs: opening CustomColor leaves it untouched. */
export const CustomColorTest: Story = {
  ...CustomColor,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvasElement }) => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--keel-color-icon-on-accent)'
    canvasElement.appendChild(probe)
    const expected = getComputedStyle(probe).color
    probe.remove()
    await expect(getComputedStyle(canvasElement.querySelector('.keel-spinner__ring')!).color).toBe(expected)
  },
}

/** Code only: the same spinner at several sizes, from the 12px minimum to Figma's 48px. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-6x)' }}>
      {[12, 16, 20, 24, 32, 48].map((size) => (
        <Spinner key={size} {...args} size={size} />
      ))}
    </div>
  ),
}
