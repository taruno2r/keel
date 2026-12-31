import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { Header } from './Header'

/** A placeholder logo: an abstract mark, not a real brand. */
const logo = (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect width="24" height="24" rx="6" fill="var(--keel-color-text-primary)" />
    <circle cx="12" cy="12" r="5" fill="var(--keel-color-surface-page)" />
  </svg>
)

const links = [
  { label: 'Home', href: '#home', currentPage: true },
  { label: 'Work', href: '#work' },
  { label: 'Writing', href: '#writing' },
]

/** Figma's Other Actions: two ghost IconButtons, 24px square with 16px icons. */
const actions = (
  <>
    <IconButton variant="ghost" size="custom" customSize={24} iconSize="small" iconName="calendar" label="Book a call" onClick={fn()} />
    <IconButton variant="ghost" size="custom" customSize={24} iconSize="small" iconName="mail" label="Send an email" onClick={fn()} />
  </>
)

const meta = {
  title: 'Components/Navigation/Header',
  component: Header,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use the header at the top of every page, for the `logo`, `links` to the main pages of the site and up ' +
          'to 4 `actions`, like Home, Work and Writing with a contact button. Use 1 to 4 links with labels of ' +
          'a word or two, and mark the page people are on with `currentPage`. The logo goes back to the home ' +
          'page; give it an accessible name. Its content is 1152px wide at most, Keel\'s page column, so it lines ' +
          'up with the page; pass `maxContentWidth` for another column. For links at the end of the page, like ' +
          'Privacy and Terms, use the ' +
          'footer instead; to move between sections of the same page, use tabs.',
      },
    },
  },
  args: { logo, logoHref: '#home', logoLabel: 'Keel home', links, actions, linksLabel: 'Main' },
  argTypes: {
    logo: { control: false },
    logoHref: { control: 'text' },
    logoLabel: { control: 'text' },
    links: { control: 'object' },
    linksPosition: { control: 'inline-radio', options: ['start', 'end'] },
    actions: { control: false },
    linksLabel: { control: 'text' },
    maxContentWidth: { control: 'number' },
  },
} satisfies Meta<typeof Header>

export default meta
type Story = StoryObj<typeof meta>

/** Figma Header with its defaults: the logo, three `.HeaderLink` (the first with currentPage = true, underlined)
 * and two IconButtons. Hover or press a link for Figma's hover and active looks (the underline); press Tab for
 * the focused look, on the logo and the links. */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('banner')).toBeInTheDocument()
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    await expect(canvas.getByRole('link', { name: 'Keel home' })).toHaveAttribute('href', '#home')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current')
    await expect(canvas.getByRole('button', { name: 'Send an email' })).toBeInTheDocument()
  },
}

/** Figma `.HeaderLink` currentPage = true on another link: only the page people are on is underlined, at the same weight as the
 * others, so the links don't move. */
export const CurrentPage: Story = {
  name: 'Current page',
  args: {
    links: [
      { label: 'Home', href: '#home' },
      { label: 'Work', href: '#work', currentPage: true },
      { label: 'Writing', href: '#writing' },
    ],
  },
}

/** The most links Figma's Navigation Links slot takes. */
export const FourLinks: Story = {
  name: 'Four links',
  args: { links: [...links, { label: 'About', href: '#about' }] },
}

/** Figma Other Actions takes any Buttons and IconButtons, with any icon (IconButton's `iconName`, Figma's icon swap).
 * Here a theme toggle and a share button, and a small secondary Button. */
export const CustomActions: Story = {
  name: 'Custom actions',
  args: {
    actions: (
      <>
        <IconButton variant="ghost" size="custom" customSize={24} iconSize="small" iconName="moon" label="Switch to dark mode" onClick={fn()} />
        <IconButton variant="ghost" size="custom" customSize={24} iconSize="small" iconName="share-2" label="Share this page" onClick={fn()} />
        <Button variant="secondary" size="small" onClick={fn()}>
          Contact
        </Button>
      </>
    ),
  },
}

/** Figma `showLogo` off: in code, leave out `logo`. */
export const NoLogo: Story = {
  name: 'No logo',
  args: { logo: undefined },
}

/** Figma `showActions` off: in code, leave out `actions`. */
export const NoActions: Story = {
  name: 'No actions',
  args: { actions: undefined },
}

/** Test for No logo and No actions, hidden from the sidebar and docs. */
export const LinksOnlyTest: Story = {
  args: { logo: undefined, actions: undefined },
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: 'Keel home' })).toBeNull()
    await expect(canvas.queryByRole('button')).toBeNull()
    await expect(canvas.getAllByRole('link')).toHaveLength(3)
  },
}

/** Code only: on a narrow screen (here a 320px phone viewport) four links wrap onto a second row. Figma doesn't
 * draw this; a mobile header is still to be designed. */
export const Narrow: Story = {
  args: FourLinks.args,
  globals: { viewport: { value: 'mobile1' } },
}

/**
 * Code only (Figma annotation on Layout): `maxContentWidth` caps the content's width at 1152px by default and
 * centres it, while the separator runs edge to edge. Here in a 1280px-wide page, so the content starts 64px from
 * each edge. Scroll sideways in a narrow window.
 */
export const MaxContentWidth: Story = {
  name: 'Max content width',
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ width: 1280 }}><Story /></div>],
}

/**
 * Code only: `maxContentWidth={1104}` caps the content at a narrower column, so in a 1280px-wide page it starts
 * 88px from each edge. Scroll sideways in a narrow window.
 */
export const CustomMaxContentWidth: Story = {
  name: 'Custom max content width',
  args: { maxContentWidth: 1104 },
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ width: 1280 }}><Story /></div>],
}

/**
 * Code only: `maxContentWidth={null}` turns the cap off, so the content spans the full width of a 1280px-wide
 * page. Scroll sideways in a narrow window.
 */
export const NoMaxContentWidth: Story = {
  name: 'No max content width',
  args: { maxContentWidth: null },
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ width: 1280 }}><Story /></div>],
}

/** Figma linksPosition = end: the logo at the start, the links at the end, before the actions. */
export const LinksEnd: Story = {
  name: 'Links end',
  args: { linksPosition: 'end' },
}

/**
 * Figma linksPosition = end, with no actions and the content capped at the default 1152px (`maxContentWidth`):
 * the portfolio's home page header, the site name at the start and the links at the end.
 */
export const LinksEndMaxContentWidth: Story = {
  name: 'Links end, max content width',
  args: { linksPosition: 'end', actions: undefined },
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ width: 1280 }}><Story /></div>],
}

/** Code only: linksPosition = end with no logo. The links stay at the end. */
export const LinksEndNoLogo: Story = {
  name: 'Links end, no logo',
  args: { linksPosition: 'end', logo: undefined, actions: undefined },
}
