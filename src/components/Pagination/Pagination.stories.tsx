import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Pagination } from './Pagination'

const meta = {
  title: 'Components/Navigation/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use pagination to move through a short list or table that’s split into pages, like a table of 40 rows ' +
          'shown 10 at a time. It takes 2 to 5 pages; for a longer list, show more on each page or let people ' +
          'filter it. To move through the steps of a form, use buttons instead, and to go back up a hierarchy, use ' +
          'breadcrumbs. Put it right below what it pages through.',
      },
    },
  },
  args: { pageCount: 3, onChange: fn() },
  argTypes: {
    pageCount: { control: 'select', options: [2, 3, 4, 5] },
    page: { control: 'select', options: [1, 2, 3, 4, 5] },
    defaultPage: { control: 'select', options: [1, 2, 3, 4, 5] },
    'aria-label': { control: 'text' },
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

/** Figma prevDisabled = true, nextDisabled = false: page 1 of 3 is current (surface/accent), so Prev is disabled.
 * The current page isn't a button. Hover or press another page for Figma's hover and active looks. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: 'Page 1' })).toBeNull()
    await expect(canvas.getByText((_, el) => el?.getAttribute('aria-current') === 'page' && el.textContent === 'Page 1')).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getByRole('button', { name: 'Page 2' })).not.toHaveAttribute('aria-current')
    await expect(canvas.getByRole('button', { name: 'Prev' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Next' })).toBeEnabled()
  },
}

/** Figma prevDisabled = false, nextDisabled = false: a page in the middle is current, so both arrows work. */
export const MiddlePage: Story = {
  name: 'Middle page',
  args: { defaultPage: 2 },
  tags: ['!test'],
}

/** Test for MiddlePage, hidden from the sidebar and docs: opening MiddlePage leaves it untouched. */
export const MiddlePageTest: Story = {
  ...MiddlePage,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Prev' })).toBeEnabled()
    await expect(canvas.getByRole('button', { name: 'Next' })).toBeEnabled()
  },
}

/** Figma prevDisabled = false, nextDisabled = true: the last page is current, so Next is disabled. */
export const LastPage: Story = {
  name: 'Last page',
  args: { defaultPage: 3 },
  tags: ['!test'],
}

/** Test for LastPage, hidden from the sidebar and docs: opening LastPage leaves it untouched. */
export const LastPageTest: Story = {
  ...LastPage,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Next' })).toBeDisabled()
  },
}

/** The fewest pages Figma's slot takes. */
export const TwoPages: Story = { name: 'Two pages', args: { pageCount: 2 } }

/** The most pages Figma's slot takes. */
export const FivePages: Story = { name: 'Five pages', args: { pageCount: 5, defaultPage: 3 } }

/** Code only: clicking a page, Next or Prev changes the current page, and `onChange` gets the new page. When Next
 * reaches the last page it's disabled, so focus moves to the current page instead of being lost; the current page
 * has no focus look and isn't in the Tab order. */
export const ChangingPage: Story = {
  name: 'Changing page',
  tags: ['!test'],
}

/** Test for ChangingPage, hidden from the sidebar and docs: opening ChangingPage leaves it untouched. */
export const ChangingPageTest: Story = {
  ...ChangingPage,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Page 2' }))
    await expect(args.onChange).toHaveBeenCalledWith(2)
    await expect(canvas.getByText((_, el) => el?.getAttribute('aria-current') === 'page' && el.textContent === 'Page 2')).toHaveAttribute('aria-current', 'page')
    await expect(canvas.queryByRole('button', { name: 'Page 2' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(args.onChange).toHaveBeenCalledWith(3)
    await expect(canvas.getByRole('button', { name: 'Next' })).toBeDisabled()
    await expect(canvas.getByText((_, el) => el?.getAttribute('aria-current') === 'page' && el.textContent === 'Page 3')).toHaveFocus()
  },
}

/** Code only: controlled with `page` and `onChange`, as when the page lives in the app's state. */
function ControlledPagination(args: Parameters<typeof Pagination>[0]) {
  const [page, setPage] = useState(1)
  return (
    <Pagination
      {...args}
      page={page}
      onChange={(next) => {
        setPage(next)
        args.onChange?.(next)
      }}
    />
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledPagination {...args} />,
}
