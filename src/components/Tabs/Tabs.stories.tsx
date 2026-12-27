import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Tabs } from './Tabs'

const items = [
  { value: 'overview', label: 'Overview' },
  { value: 'files', label: 'Files' },
  { value: 'settings', label: 'Settings' },
]

const meta = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use tabs to move between panels of related content in the same place, like a project’s overview, files and ' +
          'settings, so only one panel shows at a time. Use 2 to 5 tabs with short labels. Don’t use tabs to move ' +
          'through steps in order or to go to another page. Show the selected tab’s panel right below the tabs, and ' +
          'give the tabs an `aria-label` that says what they’re for.',
      },
    },
  },
  args: { 'aria-label': 'Project', items, onChange: fn() },
  argTypes: {
    items: { control: 'object' },
    value: { control: 'select', options: ['overview', 'files', 'settings'] },
    defaultValue: { control: 'select', options: ['overview', 'files', 'settings'] },
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

/** Figma Tabs with three `.Tab` in its Tab Items slot: the first is selected (Figma selected = true: surface/accent,
 * label in text/on-accent), the others aren't (no fill, text/primary). Hover or press an unselected tab for Figma's
 * hover and active looks; a selected tab doesn't change. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist', { name: 'Project' })).toBeInTheDocument()
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('tabindex', '0')
    await expect(canvas.getByRole('tab', { name: 'Files' })).toHaveAttribute('aria-selected', 'false')
    await expect(canvas.getByRole('tab', { name: 'Files' })).toHaveAttribute('tabindex', '-1')
  },
}

/** Clicking a tab selects it, and `onChange` gets its value. */
export const Selecting: Story = {
  name: 'Selecting a tab',
  tags: ['!test'],
}

/** Test for Selecting, hidden from the sidebar and docs: opening Selecting leaves it untouched. */
export const SelectingTest: Story = {
  ...Selecting,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Files' }))
    await expect(canvas.getByRole('tab', { name: 'Files' })).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'false')
    await expect(args.onChange).toHaveBeenCalledWith('files')
  },
}

/** Keyboard: Tab moves to the selected tab, the arrow keys (and Home and End) move and select, and Tab again
 * leaves the tabs. Figma State = focused shows on the selected tab. */
export const Keyboard: Story = {
  args: { defaultValue: 'files' },
  render: (args) => (
    <>
      <Tabs {...args} />
      <button type="button" style={{ display: 'block', marginTop: 'var(--keel-spacing-4x)' }}>
        After the tabs
      </button>
    </>
  ),
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('tab', { name: 'Files' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveFocus()
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Home}')
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    await expect(args.onChange).toHaveBeenLastCalledWith('overview')
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'After the tabs' })).toHaveFocus()
  },
}

const panels: Record<string, string> = {
  overview: 'A summary of the project: who’s on it and what’s due next.',
  files: 'The files in the project, newest first.',
  settings: 'Who can see the project, and how they’re notified.',
}

/** Code only: the tabs switch panels of content. The app renders the panels; each tab and panel point to each
 * other (`controls` on the item, `aria-labelledby` on the panel), so screen readers know which tab a panel belongs
 * to. */
export const WithPanels: Story = {
  name: 'With panels',
  args: { items: items.map((item) => ({ ...item, id: `tab-${item.value}`, controls: `panel-${item.value}` })) },
  render: function Render(args) {
    const [value, setValue] = useState('overview')
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)' }}>
        <Tabs
          {...args}
          value={value}
          onChange={(next) => {
            setValue(next)
            args.onChange?.(next)
          }}
        />
        {Object.entries(panels).map(([key, text]) => (
          <div key={key} role="tabpanel" id={`panel-${key}`} aria-labelledby={`tab-${key}`} hidden={key !== value}>
            {text}
          </div>
        ))}
      </div>
    )
  },
  tags: ['!test'],
}

/** Test for WithPanels, hidden from the sidebar and docs: opening WithPanels leaves it untouched. */
export const WithPanelsTest: Story = {
  ...WithPanels,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tabpanel', { name: 'Overview' })).toHaveTextContent('summary')
    await userEvent.click(canvas.getByRole('tab', { name: 'Settings' }))
    const panel = canvas.getByRole('tabpanel', { name: 'Settings' })
    await expect(panel).toHaveTextContent('Who can see')
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-controls', panel.id)
    await expect(canvas.queryByRole('tabpanel', { name: 'Overview' })).toBeNull()
  },
}

/** The most Figma allows: five tabs. */
export const FiveTabs: Story = {
  name: 'Five tabs',
  args: {
    items: [
      { value: 'overview', label: 'Overview' },
      { value: 'files', label: 'Files' },
      { value: 'activity', label: 'Activity' },
      { value: 'people', label: 'People' },
      { value: 'settings', label: 'Settings' },
    ],
  },
}
