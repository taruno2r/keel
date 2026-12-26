import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from './Avatar'
import samplePhoto from './sample-photo.svg'

const meta = {
  title: 'Components/Content/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use an avatar to show who a person is, like the author of a comment or the signed-in user. It shows ' +
          'their photo, or their initials when there’s no photo. When the person’s name isn’t shown next to the ' +
          'avatar, give it an accessible name with `alt`.',
      },
    },
  },
  args: {
    src: samplePhoto,
    fallback: 'TO',
    alt: 'Taylor Owens',
  },
  argTypes: {
    src: { control: 'text' },
    srcSet: { control: 'text' },
    imgProps: { control: 'object' },
    fallback: { control: 'text' },
    alt: { control: 'text' },
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

/** Figma `image` = `true`: the person's photo. */
export const Image: Story = {}

/** Figma `image` = `false`: no photo, so the initials show. */
export const Fallback: Story = {
  args: { src: undefined },
}

/**
 * A user's photo from your API, with sharper copies for high-resolution screens (`srcSet`) and loaded
 * only when it scrolls into view (`imgProps`).
 */
export const UserPhoto: Story = {
  name: 'User photo',
  args: {
    srcSet: `${samplePhoto} 2x, ${samplePhoto} 3x`,
    imgProps: { loading: 'lazy' },
  },
}

/** The photo can't load, so the initials show instead. */
export const ImageFailsToLoad: Story = {
  name: 'Image fails to load',
  args: { src: '/missing-photo.jpg' },
}

/** Every Figma variant side by side. */
export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--keel-spacing-2x)' }}>
      <Avatar {...args} src={samplePhoto} />
      <Avatar {...args} src={undefined} />
    </div>
  ),
}
