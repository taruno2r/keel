import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button'
import { Link } from '../Link'
import { Card } from './Card'
import sampleImage from './sample-image.svg'

const description =
  'Use a card to group a short summary of one thing, like an article, a product or a project, with its image, ' +
  'title, description and actions. Lay out several cards in a grid or list to let people compare and pick. Make ' +
  'the whole card clickable with `href` or `onClick` when it leads to one place; when it needs separate actions, ' +
  'keep the card static and put Buttons or Links in `actions` instead. Keep the `title` short and give the image ' +
  'an `imageAlt` when it says something the text doesn’t.'

const spacing = ['0', '1x', '2x', '3x', '4x', '5x', '6x', '8x', '10x', '12x', '16x']
const radii = ['none', 'sm', 'md', 'lg', 'xlg', 'max']

const meta = {
  title: 'Components/Content/Card',
  component: Card,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: { description: { component: description } },
  },
  // Figma draws the vertical card 320px wide and the horizontal one 640px; the card fills its container.
  decorators: [(Story, { parameters }) => <div style={{ maxWidth: parameters.cardWidth ?? 320 }}><Story /></div>],
  args: {
    title: 'Card Title',
    eyebrow: 'Eyebrow',
    description: 'Card Description',
    orientation: 'vertical',
    image: sampleImage,
    imageAlt: '',
    badge: 'Badge',
    badgeVariant: 'default',
    actions: <Button size="medium">Label</Button>,
    showBorder: true,
    padding: '4x',
    radius: 'xlg',
    headingLevel: 3,
  },
  argTypes: {
    title: { control: 'text' },
    eyebrow: { control: 'text' },
    eyebrowDateTime: { control: 'text' },
    description: { control: 'text' },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    image: { control: 'text' },
    imageAlt: { control: 'text' },
    badge: { control: 'text' },
    badgeVariant: { control: 'select', options: ['default', 'accent', 'success', 'warning', 'danger'] },
    actions: { control: false },
    children: { control: false },
    showBorder: { control: 'boolean' },
    href: { control: 'text' },
    target: { control: 'text' },
    rel: { control: 'text' },
    onClick: { control: false },
    padding: { control: 'select', options: spacing },
    radius: { control: 'select', options: radii },
    headingLevel: { control: 'select', options: [1, 2, 3, 4, 5, 6] },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

/** Figma orientation = vertical, State = default, with its defaults: image, badge, eyebrow, title, description and a Button. */
export const Default: Story = {}

/** Figma orientation = horizontal: the image beside the text, each taking half the width (Figma draws it 640px wide). */
export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  parameters: { cardWidth: 640 },
}

/** Figma showImage = false: a text-only card. */
export const WithoutImage: Story = {
  args: { image: undefined },
}

/** Figma showBadge = false, showDescription = false, showActions = false: the title only. */
export const TitleOnly: Story = {
  args: { image: undefined, badge: undefined, eyebrow: undefined, description: undefined, actions: undefined },
}

/** Figma's exposed Badge with variant = success. */
export const BadgeVariant: Story = {
  args: { badge: 'Active', badgeVariant: 'success' },
}

/** Figma Actions slot with a Button and a Link side by side. */
export const Actions: Story = {
  args: {
    actions: (
      <>
        <Button size="medium">Open</Button>
        <Link href="#details">Details</Link>
      </>
    ),
  },
}

/** Figma Actions slot (Fill width) with its Button set to Fill: a Button with `width="100%"` spans the card. */
export const FullWidthAction: Story = {
  args: { badge: undefined, actions: <Button size="medium" width="100%">Label</Button> },
}

/** Figma customContent = true: anything in the Children slot, between the text and the actions. */
export const CustomContent: Story = {
  args: {
    children: (
      <p style={{ margin: 0, color: 'var(--keel-color-text-secondary)', fontSize: 'var(--keel-typography-font-size-14)' }}>
        Updated 3 days ago by Taylor Owens
      </p>
    ),
  },
}

/** Figma showBorder = false. */
export const WithoutBorder: Story = {
  args: { showBorder: false },
}

/**
 * Figma State = hover, active and focused: a card with `href` is one link. Hover it, press it (it scales to
 * interactive/active/scale-3) and Tab to it for the focus ring. Actions aren’t shown on a clickable card.
 */
export const Clickable: Story = {
  args: { href: '#article', actions: undefined, badge: 'New', badgeVariant: 'accent' },
}

/** Figma State = hover, active and focused, as a button: a card with `onClick`. Its title is plain text, not a heading. */
export const ClickableButton: Story = {
  args: { onClick: fn(), actions: undefined },
}

/** Figma `eyebrow` as a date: with `eyebrowDateTime` (code only) it renders as `<time datetime="2026-07">`. */
export const EyebrowDate: Story = {
  args: { eyebrow: 'July 2026', eyebrowDateTime: '2026-07', badge: undefined },
}

/** Figma `showEyebrow` = false: no line above the title. */
export const WithoutEyebrow: Story = {
  args: { eyebrow: undefined },
}

/** Code only (Figma annotations): `padding` and `radius` take any spacing or radius token. Here 2x and lg. */
export const CustomPaddingAndRadius: Story = {
  args: { padding: '2x', radius: 'lg', href: '#article', actions: undefined },
}

/**
 * `padding="0"` without a border, in both orientations: the image keeps the card's radius on all four corners
 * (#95), so it sits flush with the card's edge.
 */
export const NoPadding: Story = {
  parameters: { cardWidth: 640 },
  args: { padding: '0', showBorder: false, actions: undefined, href: '#article' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--keel-spacing-6x)' }}>
      <div style={{ maxWidth: 320 }}><Card {...args} /></div>
      <Card {...args} orientation="horizontal" />
    </div>
  ),
}

/** Code only: a long title stops after two lines with “…”, as Figma truncates it; the description wraps. */
export const LongText: Story = {
  args: {
    eyebrow: 'A long eyebrow also stops after two lines with “…”, the same way Figma truncates the title above it',
    title: 'A much longer card title that keeps going well past the two lines a card title is allowed',
    description:
      'The description has no limit, so it wraps onto as many lines as it needs, and the card grows to fit it.',
  },
}

/** Code only: an image that fails to load leaves the empty image area. */
export const ImageFailsToLoad: Story = {
  args: { image: 'https://invalid.example/missing.png' },
}

/** Every Figma variant: vertical and horizontal, static and clickable. */
export const AllVariants: Story = {
  parameters: { cardWidth: 640 },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--keel-spacing-6x)' }}>
      <div style={{ maxWidth: 320 }}><Card {...args} /></div>
      <div style={{ maxWidth: 320 }}><Card {...args} href="#article" actions={undefined} /></div>
      <Card {...args} orientation="horizontal" />
      <Card {...args} orientation="horizontal" href="#article" actions={undefined} />
    </div>
  ),
}
