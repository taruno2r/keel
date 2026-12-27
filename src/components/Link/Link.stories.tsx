import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Link } from './Link'

const meta = {
  title: 'Components/Navigation/Link',
  component: Link,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a link to take people to another page or place, like a help article or the terms. It can sit inside a ' +
          'sentence, where it takes the size of the text around it. To do something, like saving or opening a dialog, ' +
          'use a button instead. Write the link text so it says where it goes, like “Read the privacy policy”, not ' +
          '“Click here”.',
      },
    },
  },
  args: {
    href: '#privacy',
    children: 'Read the privacy policy',
    onClick: fn((event: React.MouseEvent) => event.preventDefault()),
  },
  argTypes: {
    children: { control: 'text' },
    href: { control: 'text' },
  },
} satisfies Meta<typeof Link>

export default meta
type Story = StoryObj<typeof meta>

/** Figma State = default: text/accent, underlined, in Body/Medium (Keel's base text). Hover it for Figma State = hover
 * (text/accent-hover), and press and hold for State = active (text/accent-hover, scaled to interactive/active/scale-3). */
export const Default: Story = {
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement, args }) => {
    const link = canvas.getByRole('link', { name: 'Read the privacy policy' })
    await expect(link).toHaveAttribute('href', '#privacy')
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline')
    // Keel's base text (tokens/index.css) is Body/Medium, and the link takes it: 16px on a 20px line.
    await expect(getComputedStyle(link).fontSize).toBe('16px')
    await expect(getComputedStyle(link).lineHeight).toBe('20px')
    await expect(getComputedStyle(link).fontFamily).toBe(getComputedStyle(canvasElement.ownerDocument.body).fontFamily)
    await userEvent.click(link)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
}

/** Figma State = focused: Tab to the link for the focus ring (keyboard only, not on click). */
export const Keyboard: Story = {
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await userEvent.tab()
    const link = canvas.getByRole('link')
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link).outlineStyle).toBe('solid')
  },
}

/** Code only: inside a sentence, the link takes the text's size. A link too long for the rest of the line moves to
 * the next line whole (it's inline-block, for the press scale), and wraps inside itself only when it's longer than a
 * line. */
export const InASentence: Story = {
  name: 'In a sentence',
  render: (args) => (
    <p style={{ margin: 0, maxWidth: 328 }}>
      By creating an account you agree to the <Link {...args}>terms of service and the privacy policy</Link>, which
      say how we use your data.
    </p>
  ),
}

/** Code only: in smaller text (Body/Small sizes here), the link is small too, because it takes the font around it. */
export const InSmallText: Story = {
  name: 'In small text',
  render: (args) => (
    <p
      style={{
        margin: 0,
        fontSize: 'var(--keel-typography-font-size-14)',
        lineHeight: 'var(--keel-typography-line-height-18)',
      }}
    >
      Need help? <Link {...args}>Contact support</Link>
    </p>
  ),
  tags: ['!test'],
}

/** Test for InSmallText, hidden from the sidebar and docs: opening InSmallText leaves it untouched. */
export const InSmallTextTest: Story = {
  ...InSmallText,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link')
    await expect(getComputedStyle(link).fontSize).toBe(getComputedStyle(canvasElement.querySelector('p') as Element).fontSize)
  },
}

/** Code only: `target="_blank"` opens it in a new tab. Say so in the text, as Figma has no new-tab icon. */
export const NewTab: Story = {
  name: 'Opens in a new tab',
  args: { target: '_blank', rel: 'noreferrer', children: 'Read the guide (opens in a new tab)' },
}
