import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor } from 'storybook/test'
import { Select } from './Select'

const countries = [
  { value: 'ca', label: 'Canada' },
  { value: 'fr', label: 'France' },
  { value: 'in', label: 'India' },
  { value: 'jp', label: 'Japan' },
  { value: 'nz', label: 'New Zealand' },
]

const timeZones = [
  'Pacific/Honolulu',
  'America/Anchorage',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Sao_Paulo',
  'Atlantic/Azores',
  'Europe/London',
  'Europe/Paris',
  'Europe/Athens',
  'Africa/Nairobi',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Bangkok',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
].map((zone) => ({ value: zone, label: zone.replace(/_/g, ' ') }))

// The options float over what follows the Select, so stories that open it leave room for them.
// They're in the browser's top layer, so stories that end with them open render in their own frame on the
// docs page, where they'd otherwise float over the page around the story.
const ownFrame = { docs: { story: { inline: false, height: '360px' } } }
const roomForOptions: Decorator = (Story) => (
  <div style={{ paddingBottom: 280 }}>
    <Story />
  </div>
)

const meta = {
  title: 'Components/Forms/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a select to let people choose one option from a list, like a country or a time zone, when there are ' +
          'too many options to show at once. For two to five options, use radio buttons instead, so people can see ' +
          'them all. Always give it a clear label. Use `description` for a hint, and `error` to explain what’s ' +
          'wrong and how to fix it.',
      },
    },
  },
  // Figma's component is 328px wide; the Select fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 328 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Country',
    options: countries,
    showLabel: true,
    required: false,
    disabled: false,
    onChange: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    showLabel: { control: 'boolean' },
    required: { control: 'boolean' },
    description: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    options: { control: 'object' },
    defaultValue: { control: 'select', options: [undefined, ...countries.map((c) => c.value)] },
    value: { control: 'select', options: [undefined, ...countries.map((c) => c.value)] },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    name: { control: 'text' },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

/** Figma State = default, open = false, with Populated = false: nothing chosen yet. Click it to choose a country. */
export const Default: Story = {
  decorators: [roomForOptions],
  tags: ['!test'],
}

/** Test for Default, hidden from the sidebar and docs: opening Default leaves it untouched. */
export const DefaultTest: Story = {
  ...Default,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement, args }) => {
    const select = canvas.getByRole('combobox', { name: 'Country' })
    await expect(select).toHaveAttribute('aria-expanded', 'false')
    await expect(select).toHaveTextContent('')
    await expect(canvas.queryByRole('listbox')).toBeNull()

    await userEvent.click(select)
    await expect(select).toHaveFocus()
    await expect(select).toHaveAttribute('aria-expanded', 'true')
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    const list = canvas.getByRole('listbox', { name: 'Country' })
    await expect(list).toBeVisible()
    // Opened with the mouse: no option shows the focus ring.
    await expect(list.querySelector('.keel-select__option--focused')).toBeNull()

    // The options are exactly as wide as the input and line up with it, even though a click opens them while
    // the input is still scaling back from its press.
    const field = canvasElement.querySelector('.keel-select__field')!.getBoundingClientRect()
    const popup = canvasElement.querySelector('.keel-select__popup')!.getBoundingClientRect()
    await expect([popup.left, popup.width]).toEqual([field.left, field.width])

    await userEvent.click(canvas.getByRole('option', { name: 'Japan' }))
    await expect(args.onChange).toHaveBeenCalledWith('jp')
    await expect(select).toHaveAttribute('aria-expanded', 'false')
    await expect(select).toHaveTextContent('Japan')
    await expect(select).toHaveFocus()

    // Clicking the label focuses the Select without opening it, as with a native select.
    select.blur()
    await userEvent.click(canvas.getByText('Country'))
    await expect(select).toHaveFocus()
    await expect(select).toHaveAttribute('aria-expanded', 'false')
  },
}

/** Figma Populated = true: an option is chosen, and the input shows its label. */
export const Populated: Story = {
  args: { defaultValue: 'fr' },
  tags: ['!test'],
}

/** Test for Populated, hidden from the sidebar and docs: opening Populated leaves it untouched. */
export const PopulatedTest: Story = {
  ...Populated,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).toHaveTextContent('France')
  },
}

/** Figma open = true: the options, with the chosen one (Figma .Option selected = true) checked. */
export const Open: Story = {
  parameters: ownFrame,
  args: { defaultValue: 'ca', defaultOpen: true },
  decorators: [roomForOptions],
  tags: ['!test'],
}

/** Test for Open, hidden from the sidebar and docs: opening Open leaves it untouched. */
export const OpenTest: Story = {
  ...Open,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox')
    await expect(select).toHaveAttribute('aria-expanded', 'true')
    const chosen = canvas.getByRole('option', { name: 'Canada' })
    await expect(chosen).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('option', { name: 'France' })).toHaveAttribute('aria-selected', 'false')
    // The chosen option is the highlighted one, for screen readers.
    await expect(select).toHaveAttribute('aria-activedescendant', chosen.id)
  },
}

/**
 * Keyboard use, and Figma .Option State = focused (with selected = false and true): the highlighted option gets
 * the focus ring. Focus stays on the input. Tab to the Select, then use the arrow keys, Home, End, letters,
 * Enter and Escape.
 */
export const Keyboard: Story = {
  args: { defaultValue: 'fr' },
  decorators: [roomForOptions],
  tags: ['!test'],
}

/** Test for Keyboard, hidden from the sidebar and docs: opening Keyboard leaves it untouched. */
export const KeyboardTest: Story = {
  ...Keyboard,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const select = canvas.getByRole('combobox')
    await userEvent.tab()
    await expect(select).toHaveFocus()

    // Down arrow opens the options on the chosen one, with the focus ring.
    await userEvent.keyboard('{ArrowDown}')
    await expect(select).toHaveAttribute('aria-expanded', 'true')
    const france = canvas.getByRole('option', { name: 'France' })
    await expect(select).toHaveAttribute('aria-activedescendant', france.id)
    await expect(france).toHaveClass('keel-select__option--focused')

    await userEvent.keyboard('{ArrowDown}')
    const india = canvas.getByRole('option', { name: 'India' })
    await expect(select).toHaveAttribute('aria-activedescendant', india.id)
    await expect(india).toHaveClass('keel-select__option--focused')
    await expect(france).not.toHaveClass('keel-select__option--focused')

    // End and Home go to the last and first option; typing a letter goes to the next option starting with it.
    await userEvent.keyboard('{End}')
    await expect(select).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'New Zealand' }).id)
    await userEvent.keyboard('{Home}')
    await expect(select).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Canada' }).id)
    await userEvent.keyboard('j')
    await expect(select).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: 'Japan' }).id)

    // Enter chooses it and closes.
    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('jp')
    await expect(select).toHaveAttribute('aria-expanded', 'false')
    await expect(select).toHaveTextContent('Japan')
    await expect(select).toHaveFocus()

    // Escape closes without choosing.
    await userEvent.keyboard(' ')
    await expect(select).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{ArrowUp}{Escape}')
    await expect(select).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onChange).toHaveBeenCalledTimes(1)
  },
}

/** Figma description = true: helper text under the Select. */
export const WithDescription: Story = {
  args: { label: 'Time zone', options: timeZones, description: 'Used for reminders and due dates.' },
  tags: ['!test'],
}

/** Test for WithDescription, hidden from the sidebar and docs: opening WithDescription leaves it untouched. */
export const WithDescriptionTest: Story = {
  ...WithDescription,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('combobox')).toHaveAccessibleDescription(args.description!)
  },
}

/** Figma Label required = true: the required symbol, and the Select is marked as required. */
export const Required: Story = {
  args: { required: true },
  tags: ['!test'],
}

/** Test for Required, hidden from the sidebar and docs: opening Required leaves it untouched. */
export const RequiredTest: Story = {
  ...Required,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Country' })
    await expect(select).toHaveAttribute('aria-required', 'true')
  },
}

/** Figma error = true, with its errorText. Hover, press or focus it to see Figma's error + hover, active and focused variants. */
export const ErrorState: Story = {
  name: 'Error',
  args: {
    required: true,
    description: 'Where we’ll send your order.',
    error: 'Choose the country you live in.',
  },
  tags: ['!test'],
}

/** Test for ErrorState, hidden from the sidebar and docs: opening ErrorState leaves it untouched. */
export const ErrorStateTest: Story = {
  ...ErrorState,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const select = canvas.getByRole('combobox')
    await expect(select).toHaveAttribute('aria-invalid', 'true')
    // The error is read first, then the description, the same order as on screen.
    await expect(select).toHaveAccessibleDescription(`${args.error} ${args.description}`)
  },
}

/** Figma open = true with error = true: the input keeps its error look while the options show. */
export const ErrorOpen: Story = {
  parameters: ownFrame,
  name: 'Error, open',
  args: { error: 'Choose the country you live in.', defaultOpen: true },
  decorators: [roomForOptions],
}

/** Figma disabled = true: only the input is dimmed, the label keeps full opacity. It can't be focused or opened. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'in' },
  tags: ['!test'],
}

/** Test for Disabled, hidden from the sidebar and docs: opening Disabled leaves it untouched. */
export const DisabledTest: Story = {
  ...Disabled,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    const select = canvas.getByRole('combobox')
    await expect(select).toBeDisabled()
    await userEvent.click(select, { pointerEventsCheck: 0 })
    await expect(select).toHaveAttribute('aria-expanded', 'false')
    await expect(args.onOpenChange).not.toHaveBeenCalled()
  },
}

/** Figma showLabel = false: no visible label. Screen readers still announce “Country”. */
export const HiddenLabel: Story = {
  args: { showLabel: false },
  tags: ['!test'],
}

/** Test for HiddenLabel, hidden from the sidebar and docs: opening HiddenLabel leaves it untouched. */
export const HiddenLabelTest: Story = {
  ...HiddenLabel,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByText(args.label)).toBeNull()
    await expect(canvas.getByRole('combobox', { name: args.label })).toBeInTheDocument()
  },
}

/**
 * Code only: more options than fit. Figma's list stops at 240px; in code it scrolls, and keeps the highlighted
 * option in view.
 */
export const LongList: Story = {
  parameters: ownFrame,
  name: 'Long list',
  args: { label: 'Time zone', options: timeZones, defaultValue: 'Asia/Tokyo' },
  decorators: [roomForOptions],
  tags: ['!test'],
}

/** Test for LongList, hidden from the sidebar and docs: opening LongList leaves it untouched. */
export const LongListTest: Story = {
  ...LongList,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('combobox'))
    const list = canvasElement.querySelector<HTMLElement>('.keel-select__options')!
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    // Opens scrolled to the chosen option.
    const tokyo = canvas.getByRole('option', { name: 'Asia/Tokyo' })
    await waitFor(() => {
      const l = list.getBoundingClientRect()
      const o = tokyo.getBoundingClientRect()
      expect(o.top >= l.top && o.bottom <= l.bottom).toBe(true)
    })
  },
}

/** Code only: with `name`, the chosen `value` is sent with the form. */
export const InAForm: Story = {
  name: 'In a form',
  args: { name: 'country', defaultValue: 'nz' },
  render: (args) => (
    <form aria-label="Shipping" onSubmit={(event) => event.preventDefault()}>
      <Select {...args} />
    </form>
  ),
  tags: ['!test'],
}

/** Test for InAForm, hidden from the sidebar and docs: opening InAForm leaves it untouched. */
export const InAFormTest: Story = {
  ...InAForm,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const form = canvas.getByRole('form', { name: 'Shipping' }) as HTMLFormElement
    await expect(new FormData(form).get('country')).toBe('nz')
    await userEvent.click(canvas.getByRole('combobox'))
    await userEvent.click(canvas.getByRole('option', { name: 'India' }))
    await expect(new FormData(form).get('country')).toBe('in')
  },
}

/**
 * Code only: `required` with nothing chosen stops the form from being sent, like a native field, and the browser
 * moves focus to the Select.
 */
export const RequiredInAForm: Story = {
  name: 'Required, in a form',
  args: { name: 'country', required: true },
  render: (args) => (
    <form aria-label="Shipping" onSubmit={(event) => event.preventDefault()}>
      <Select {...args} />
    </form>
  ),
  tags: ['!test'],
}

/** Test for RequiredInAForm, hidden from the sidebar and docs: opening RequiredInAForm leaves it untouched. */
export const RequiredInAFormTest: Story = {
  ...RequiredInAForm,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const form = canvas.getByRole('form', { name: 'Shipping' }) as HTMLFormElement
    const select = canvas.getByRole('combobox')
    await expect(form.checkValidity()).toBe(false)
    form.reportValidity()
    await expect(select).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(form.checkValidity()).toBe(true)
  },
}

/**
 * Code only: inside a container that cuts off what overflows it (`overflow: hidden`), the options still show in
 * full: they open in the browser's top layer, above everything.
 */
export const InAClippingContainer: Story = {
  parameters: ownFrame,
  name: 'In a clipping container',
  args: { defaultOpen: true, defaultValue: 'ca' },
  decorators: [
    (Story) => (
      <div style={{ height: 120, overflow: 'hidden', outline: '1px dashed var(--keel-color-border-subtle)' }}>
        <Story />
      </div>
    ),
    roomForOptions,
  ],
  tags: ['!test'],
}

/** Test for InAClippingContainer, hidden from the sidebar and docs: opening InAClippingContainer leaves it untouched. */
export const InAClippingContainerTest: Story = {
  ...InAClippingContainer,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const popup = canvasElement.querySelector<HTMLElement>('.keel-select__popup')!
    await expect(popup.matches(':popover-open')).toBe(true)
    // The last option is below the container's bottom edge, and nothing covers it.
    const last = canvas.getByRole('option', { name: 'New Zealand' })
    const box = last.getBoundingClientRect()
    await expect(document.elementFromPoint(box.left + 10, box.top + box.height / 2)?.closest('[role="option"]')).toBe(last)
  },
}

/** Code only: near the bottom of the screen, where the options don’t fit below the input, they open above it. */
export const NearTheBottom: Story = {
  parameters: ownFrame,
  name: 'Near the bottom of the screen',
  decorators: [
    (Story) => (
      <div style={{ height: 'calc(100vh - 2 * var(--keel-spacing-4x))', display: 'flex', alignItems: 'flex-end' }}>
        <div style={{ width: '100%' }}>
          <Story />
        </div>
      </div>
    ),
  ],
  tags: ['!test'],
}

/** Test for NearTheBottom, hidden from the sidebar and docs: opening NearTheBottom leaves it untouched. */
export const NearTheBottomTest: Story = {
  ...NearTheBottom,
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole('combobox')
    await userEvent.click(select)
    const popup = canvasElement.querySelector<HTMLElement>('.keel-select__popup')!
    await waitFor(() => expect(popup.dataset.side).toBe('top'))
    await expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(select.getBoundingClientRect().top)
  },
}
