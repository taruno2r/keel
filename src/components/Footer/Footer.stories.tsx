import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from '../Link'
import { Footer } from './Footer'

const meta = {
  title: 'Components/Navigation/Footer',
  component: Footer,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use the footer at the bottom of every page, for the `copyrightText` and up to five links to pages ' +
          'people look for at the end, like Privacy, Terms and Contact. Keep the link labels to a word or two. ' +
          'Its content is 1152px wide at most, Keel\'s page column, so it lines up with the page; pass ' +
          '`maxContentWidth` for another column. ' +
          'For the main way around the product, use the header instead.',
      },
    },
  },
  args: {
    copyrightText: '©2026 Keel',
    linksLabel: 'Footer',
    children: (
      <>
        <Link href="#privacy">Privacy</Link>
        <Link href="#terms">Terms</Link>
        <Link href="#contact">Contact</Link>
      </>
    ),
  },
  argTypes: {
    copyrightText: { control: 'text' },
    linksLabel: { control: 'text' },
    maxContentWidth: { control: 'number' },
    children: { control: false },
  },
} satisfies Meta<typeof Footer>

export default meta
type Story = StoryObj<typeof meta>

/** Figma Footer with its defaults: the copyright and three Links in the Links slot. */
export const Default: Story = {}

/** Figma Links slot with five Links, the most a footer shows. */
export const FiveLinks: Story = {
  name: 'Five links',
  args: {
    children: (
      <>
        <Link href="#about">About</Link>
        <Link href="#privacy">Privacy</Link>
        <Link href="#terms">Terms</Link>
        <Link href="#help">Help</Link>
        <Link href="#contact">Contact</Link>
      </>
    ),
  },
}

/** Figma Links slot empty: the copyright only. */
export const CopyrightOnly: Story = {
  name: 'Copyright only',
  args: { children: undefined },
}

/**
 * Code only: on a narrow screen (here a 320px phone viewport) the links move to their own row under the
 * copyright, and wrap.
 */
export const Narrow: Story = {
  args: FiveLinks.args,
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
