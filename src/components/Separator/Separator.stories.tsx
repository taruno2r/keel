import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Separator } from './Separator'

const meta = {
  title: 'Components/Content/Separator',
  component: Separator,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a separator to divide groups of content, like the sections of a settings page or the items above and ' +
          'below a list. It stretches across its container; set the space around it with the layout’s gap. Use it ' +
          'sparingly: spacing alone often separates content well enough. For a line that’s only decoration, pass ' +
          '`aria-hidden`, so screen readers don’t announce it.',
      },
    },
  },
  // Figma's component is 347px wide; the separator fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 347 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

/** Figma Separator: a border/subtle line, border/width/sm (1px) thick, across the container. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const separator = canvas.getByRole('separator')
    const probe = document.createElement('span')
    probe.style.color = 'var(--keel-color-border-subtle)'
    canvasElement.appendChild(probe)
    const borderSubtle = getComputedStyle(probe).color
    probe.remove()
    await expect(separator.getBoundingClientRect().height).toBe(1)
    await expect(separator.getBoundingClientRect().width).toBe((canvasElement.firstElementChild as HTMLElement).getBoundingClientRect().width)
    await expect(getComputedStyle(separator).borderTopColor).toBe(borderSubtle)
  },
}

/** Code only: between two sections in a column layout, with the space set by the layout's gap. */
export const BetweenSections: Story = {
  name: 'Between sections',
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)' }}>
      <p style={{ margin: 0 }}>Email notifications</p>
      <Separator {...args} />
      <p style={{ margin: 0 }}>Push notifications</p>
    </div>
  ),
  tags: ['!test'],
}

/** Test for BetweenSections, hidden from the sidebar and docs: opening BetweenSections leaves it untouched. */
export const BetweenSectionsTest: Story = {
  ...BetweenSections,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator').getBoundingClientRect().height).toBe(1)
  },
}

/** Code only: a purely visual line, hidden from screen readers with `aria-hidden`. */
export const Decorative: Story = {
  args: { 'aria-hidden': true },
  tags: ['!test'],
}

/** Test for Decorative, hidden from the sidebar and docs: opening Decorative leaves it untouched. */
export const DecorativeTest: Story = {
  ...Decorative,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('separator')).toBeNull()
  },
}
