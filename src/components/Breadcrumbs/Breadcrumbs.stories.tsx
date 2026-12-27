import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Breadcrumbs } from './Breadcrumbs'

const items = [
  { label: 'Projects', href: '#projects' },
  { label: 'Keel', href: '#keel' },
  { label: 'Settings' },
]

const meta = {
  title: 'Components/Navigation/Breadcrumbs',
  component: Breadcrumbs,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use breadcrumbs to show where a page sits in a hierarchy and to let people go back up it, like ' +
          'Projects / Keel / Settings. Put them at the top of the page, above its title, with 2 to 5 items from the ' +
          'top level down to the current page, which comes last and isn’t a link. Name each item as its page’s ' +
          'title names it. Don’t use breadcrumbs for steps in a flow or to show history; for moving between ' +
          'sections of the same page, use tabs instead.',
      },
    },
  },
  args: { items },
  argTypes: {
    items: { control: 'object' },
    'aria-label': { control: 'text' },
  },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

/** Figma Breadcrumbs with three `.Breadcrumb` in its Items slot: two links (currentPage = false, text/secondary)
 * and the current page (currentPage = true, text/primary). Hover or press a link for Figma's hover and active
 * looks; press Tab for the focused look. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expect(canvas.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects')
    await expect(canvas.queryByRole('link', { name: 'Settings' })).toBeNull()
    await expect(canvas.getByText('Settings')).toHaveAttribute('aria-current', 'page')
  },
}

/** The fewest items Figma's slot takes: one link and the current page. */
export const TwoItems: Story = {
  name: 'Two items',
  args: { items: [{ label: 'Projects', href: '#projects' }, { label: 'Keel' }] },
}

/** The most items Figma's slot takes. */
export const FiveItems: Story = {
  name: 'Five items',
  args: {
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Projects', href: '#projects' },
      { label: 'Keel', href: '#keel' },
      { label: 'Components', href: '#components' },
      { label: 'Breadcrumbs' },
    ],
  },
}

/** Code only: in a narrow container the trail wraps onto more lines, keeping each label next to its divider.
 * Figma doesn't draw this. */
export const Wrapping: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 200 }}><Story /></div>],
  args: {
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Projects', href: '#projects' },
      { label: 'Keel design system', href: '#keel' },
      { label: 'Components', href: '#components' },
      { label: 'Breadcrumbs' },
    ],
  },
}
