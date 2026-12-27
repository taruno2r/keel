import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { iconNames } from '../../icons/generated/icons'
import { Button } from './Button'

const meta = {
  title: 'Components/Actions/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a button to trigger an action, like submitting a form, saving changes, or confirming a choice. ' +
          'Use **Primary** for the main action in a page or dialog, and **Secondary** for supporting actions next to it. ' +
          'Use **Ghost** for low-emphasis actions, and **Danger** for destructive actions like deleting. ' +
          'To take people to another page, use a link instead.',
      },
    },
  },
  args: {
    children: 'Label',
    variant: 'primary',
    size: 'small',
    disabled: false,
    loading: false,
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    children: { control: 'text', name: 'label' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    width: { control: 'text' },
    iconLeft: { control: 'select', options: [undefined, ...iconNames], labels: { undefined: '(none)' } },
    iconRight: { control: 'select', options: [undefined, ...iconNames], labels: { undefined: '(none)' } },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = {
  args: { variant: 'secondary' },
}

export const Ghost: Story = {
  args: { variant: 'ghost' },
}

export const Danger: Story = {
  args: { variant: 'danger', children: 'Delete' },
}

/** Figma iconLeft and iconRight on, with the default iconLeftName and iconRightName. Pick other icons in the
 * controls. */
export const WithIcons: Story = {
  args: { iconLeft: 'search', iconRight: 'chevron-down' },
}

/** Icons in every Figma variant and size: 12, 16 and 20px, coloured to match the label. */
export const IconsAllVariants: Story = {
  args: { iconLeft: 'search', iconRight: 'chevron-down' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', alignItems: 'center', gap: 'var(--keel-spacing-2x)' }}>
      {(['primary', 'secondary', 'ghost', 'danger'] as const).flatMap((variant) =>
        (['small', 'medium', 'large'] as const).map((size) => (
          <Button key={`${variant}-${size}`} {...args} variant={variant} size={size} />
        )),
      )}
    </div>
  ),
}

/** Figma disabled = true: every variant at the interactive/disabled opacity, with no hover or press. */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--keel-spacing-4x)' }}>
      <Button {...args} variant="primary" />
      <Button {...args} variant="secondary" />
      <Button {...args} variant="ghost" />
      <Button {...args} variant="danger" />
    </div>
  ),
}

/** Figma loading = true (drawn with disabled = true): every variant at the interactive/disabled opacity, with a
 * Spinner after the label in the icon colour. The button is disabled and marked busy. */
export const Loading: Story = {
  args: { loading: true, children: 'Save' },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--keel-spacing-4x)' }}>
      <Button {...args} variant="primary" />
      <Button {...args} variant="secondary" />
      <Button {...args} variant="ghost" />
      <Button {...args} variant="danger" />
    </div>
  ),
  tags: ['!test'],
}

/** Test for Loading, hidden from the sidebar and docs: opening Loading leaves it untouched. */
export const LoadingTest: Story = {
  ...Loading,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement, args }) => {
    const buttons = canvas.getAllByRole('button', { name: 'Save' })
    await expect(buttons).toHaveLength(4)
    for (const button of buttons) {
      await expect(button).toBeDisabled()
      await expect(button).toHaveAttribute('aria-busy', 'true')
      // The spinner is silent: the button's name is still just its label, and there's no separate status.
      await expect(button.querySelector('.keel-spinner')).toHaveAttribute('aria-hidden', 'true')
    }
    await expect(canvas.queryByRole('status')).toBeNull()
    // Each spinner takes its variant's icon colour.
    const color = (token: string) => {
      const probe = document.createElement('span')
      probe.style.color = `var(${token})`
      canvasElement.appendChild(probe)
      const value = getComputedStyle(probe).color
      probe.remove()
      return value
    }
    const expected = ['--keel-color-icon-on-accent', '--keel-color-icon-default', '--keel-color-icon-default', '--keel-color-icon-on-feedback']
    for (const [i, button] of buttons.entries()) {
      await expect(getComputedStyle(button.querySelector('.keel-spinner__ring')!).color).toBe(color(expected[i]))
    }
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** Figma loading = true at each size: the Spinner is the icon size (12, 16 and 20px). */
export const LoadingSizes: Story = {
  name: 'Loading sizes',
  args: { loading: true, children: 'Save' },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-4x)' }}>
      <Button {...args} size="small" />
      <Button {...args} size="medium" />
      <Button {...args} size="large" />
    </div>
  ),
  tags: ['!test'],
}

/** Test for LoadingSizes, hidden from the sidebar and docs: opening LoadingSizes leaves it untouched. */
export const LoadingSizesTest: Story = {
  ...LoadingSizes,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvasElement }) => {
    const sizes = [...canvasElement.querySelectorAll('.keel-spinner')].map((s) => s.getBoundingClientRect().width)
    await expect(sizes).toEqual([12, 16, 20])
  },
}

/** Code only: a fixed width in pixels (in Figma, resize the instance). The content stays centred. */
export const FixedWidth: Story = {
  name: 'Fixed width',
  args: { width: 240, children: 'Continue' },
  tags: ['!test'],
}

/** Test for FixedWidth, hidden from the sidebar and docs: opening FixedWidth leaves it untouched. */
export const FixedWidthTest: Story = {
  ...FixedWidth,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button').getBoundingClientRect().width).toBe(240)
  },
}

/** Code only: `width="100%"` fills the container, here 328px wide, like a form's submit button. */
export const FullWidth: Story = {
  name: 'Full width',
  args: { width: '100%', size: 'medium', children: 'Create account' },
  decorators: [
    (Story) => (
      <div style={{ width: 328 }}>
        <Story />
      </div>
    ),
  ],
  tags: ['!test'],
}

/** Test for FullWidth, hidden from the sidebar and docs: opening FullWidth leaves it untouched. */
export const FullWidthTest: Story = {
  ...FullWidth,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button').getBoundingClientRect().width).toBe(328)
  },
}

/** Code only: a width below the size's minimum (here 20px on small) is drawn at the minimum, 44px, and a long
 * label in a narrow button ends in "…". */
export const WidthLimits: Story = {
  name: 'Width limits',
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--keel-spacing-4x)' }}>
      <Button {...args} width={20}>
        OK
      </Button>
      <Button {...args} width={120}>
        Save all changes to this project
      </Button>
    </div>
  ),
  tags: ['!test'],
}

/** Test for WidthLimits, hidden from the sidebar and docs: opening WidthLimits leaves it untouched. */
export const WidthLimitsTest: Story = {
  ...WidthLimits,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const [narrow, truncated] = canvas.getAllByRole('button')
    await expect(narrow.getBoundingClientRect().width).toBe(44)
    await expect(truncated.getBoundingClientRect().width).toBe(120)
    const label = truncated.querySelector('.keel-button__label')!
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
  },
}
