import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { iconNames } from '../../icons/generated/icons'
import { IconButton } from './IconButton'

const meta = {
  title: 'Components/Actions/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use an icon button for a common action that a familiar icon explains on its own, like copying, closing or ' +
          'opening a menu, when there isn’t room for a label. Use **Primary** for the main action, **Ghost** for ' +
          'low-emphasis actions, like the tools in a toolbar, and **Danger** for destructive actions, like deleting. ' +
          'Always give it a `label` that says what it does, for screen readers. When the icon might not be clear, ' +
          'use a button with a visible label instead.',
      },
    },
  },
  args: {
    iconName: 'copy',
    label: 'Copy link',
    variant: 'primary',
    size: 'small',
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    iconName: { control: 'select', options: iconNames },
    label: { control: 'text' },
    variant: { control: 'select', options: ['primary', 'ghost', 'danger'] },
    size: { control: 'select', options: ['small', 'medium', 'large', 'custom'] },
    customSize: { control: { type: 'number', min: 12 }, if: { arg: 'size', eq: 'custom' } },
    iconSize: { control: 'select', options: ['xsmall', 'small', 'medium', 'large', 'custom'], if: { arg: 'size', eq: 'custom' } },
    iconCustomSize: { control: { type: 'number', min: 12 }, if: { arg: 'iconSize', eq: 'custom' } },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

/** Figma variant = primary, size = small, with Figma's default icon. Hover, press or Tab to it for the
 * hover, active and focused states. */
export const Primary: Story = {}

/** Figma variant = ghost. */
export const Ghost: Story = {
  args: { variant: 'ghost' },
}

/** Figma variant = danger, for a destructive action. */
export const Danger: Story = {
  args: { variant: 'danger', iconName: 'trash-2', label: 'Delete' },
}

/** Figma size = small (32px), medium (40px) and large (48px), with 16, 20 and 24px icons. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-2x)' }}>
      <IconButton {...args} size="small" />
      <IconButton {...args} size="medium" />
      <IconButton {...args} size="large" />
    </div>
  ),
}

/** Figma size = custom: any square size (`customSize`) with any icon size (`iconSize`), like the 20px
 * ghost close button with a 16px icon in Toast. */
export const CustomSize: Story = {
  args: { variant: 'ghost', size: 'custom', customSize: 20, iconSize: 'small', iconName: 'x', label: 'Close' },
}

/** Figma disabled = true, for every variant. */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-2x)' }}>
      <IconButton {...args} variant="primary" />
      <IconButton {...args} variant="ghost" />
      <IconButton {...args} variant="danger" />
    </div>
  ),
}

/** Every Figma variant and size side by side. */
export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', alignItems: 'center', gap: 'var(--keel-spacing-2x)' }}>
      {(['primary', 'ghost', 'danger'] as const).flatMap((variant) =>
        (['small', 'medium', 'large'] as const).map((size) => (
          <IconButton key={`${variant}-${size}`} {...args} variant={variant} size={size} />
        )),
      )}
    </div>
  ),
}

/** A ghost toolbar: low-emphasis actions that each explain themselves with an icon. */
export const Toolbar: Story = {
  render: (args) => (
    <div role="toolbar" aria-label="Text formatting" style={{ display: 'flex', gap: 'var(--keel-spacing-1x)' }}>
      <IconButton {...args} variant="ghost" iconName="copy" label="Copy" />
      <IconButton {...args} variant="ghost" iconName="search" label="Search" />
      <IconButton {...args} variant="ghost" iconName="chevron-down" label="More options" />
    </div>
  ),
}
