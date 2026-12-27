import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { Tooltip } from './Tooltip'

const meta = {
  title: 'Components/Overlays/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a tooltip to explain a control in a few words when people point at it or move focus to it, like ' +
          'what an icon button does or why a setting matters. Keep the `content` to a short line of plain text. ' +
          'Don’t put anything people need, like an error or instructions, only in a tooltip: people on touch ' +
          'screens can’t see it, so put it on the page instead.',
      },
    },
  },
  // Room around the trigger so the tooltip has space on every side.
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--keel-spacing-16x)', display: 'flex', justifyContent: 'center' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    content: 'This is a tooltip',
    placement: 'top',
    align: 'center',
    children: <Button variant="secondary">Hover or focus me</Button>,
  },
  argTypes: {
    content: { control: 'text' },
    placement: { control: 'select', options: ['top', 'bottom', 'left', 'right'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    children: { control: false },
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

/** Figma's Tooltip, above its trigger. Hover the button (or Tab to it): the tooltip shows after 300ms. */
export const Default: Story = {}

/** Code only: keyboard focus shows the tooltip and Escape hides it, leaving focus on the trigger. */
export const Keyboard: Story = {
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await waitFor(() => expect(screen.getByRole('tooltip')).toBeVisible())
    await expect(button).toHaveAccessibleDescription('This is a tooltip')
    await userEvent.keyboard('{Escape}')
    await expect(screen.queryByRole('tooltip')).toBeNull()
    await expect(button).toHaveFocus()
  },
}

/** Figma's max width: longer text wraps at 240px. Hover or focus the button to see it. */
export const LongContent: Story = {
  args: {
    content: 'Members can see every project in the workspace, but only admins can change its settings.',
  },
}

/** On an icon button, the tooltip names the action for people who can see it; the button's own `label`
 * names it for screen readers. Hover or focus the button to see it. */
export const OnIconButton: Story = {
  args: {
    content: 'Copy link',
    children: <IconButton iconName="copy" label="Copy link" variant="ghost" />,
  },
}

const placements = ['top', 'bottom', 'left', 'right'] as const
const aligns = ['start', 'center', 'end'] as const

/**
 * Code only: triggers in the corners and at the edges of the screen, all with `placement` top and `align`
 * center. Hover or focus one: where that doesn't fit, the tooltip moves to the side and alignment that does,
 * so it's never cut off.
 */
export const NearTheEdges: Story = {
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 400 } } },
  render: (args) => (
    // Fills the screen (over the decorator's padding) so the triggers sit right at its edges.
    <div style={{ position: 'fixed', inset: 0 }}>
      {(
        [
          ['top-left', { top: 0, left: 0 }],
          ['top', { top: 0, left: '50%', transform: 'translateX(-50%)' }],
          ['top-right', { top: 0, right: 0 }],
          ['left', { top: '50%', left: 0, transform: 'translateY(-50%)' }],
          ['right', { top: '50%', right: 0, transform: 'translateY(-50%)' }],
          ['bottom-left', { bottom: 0, left: 0 }],
          ['bottom-right', { bottom: 0, right: 0 }],
        ] as const
      ).map(([name, position]) => (
        <div key={name} style={{ position: 'absolute', ...position }}>
          <Tooltip {...args} content="This is a tooltip">
            <Button variant="secondary">{name}</Button>
          </Tooltip>
        </div>
      ))}
    </div>
  ),
}

/** Code only: every `placement` and `align`. Hover or focus a button to see its tooltip. */
export const Placements: Story = {
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, auto)',
        // Room between triggers for their tooltips (layout only, so plain px).
        gap: '112px 200px',
        justifyContent: 'center',
      }}
    >
      {placements.flatMap((placement) =>
        aligns.map((align) => (
          <Tooltip key={`${placement}-${align}`} {...args} placement={placement} align={align} content={`${placement} ${align}`}>
            <Button variant="secondary">
              {placement} / {align}
            </Button>
          </Tooltip>
        )),
      )}
    </div>
  ),
}
