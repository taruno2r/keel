import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button'
import { Toast, type ToastProps } from './Toast'

const meta = {
  title: 'Components/Feedback/Toast',
  component: Toast,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a toast to confirm the result of something people just did, like “Changes saved” or “Upload ' +
          'failed”, without interrupting them. Use **Success**, **Warning** or **Danger** to show the outcome, ' +
          'and **Default** for neutral messages. Keep the `title` to a few words and put any detail in the ' +
          '`description`. Toasts disappear on their own, so never use one for something people must act on or ' +
          'read later; use a message on the page instead.',
      },
    },
  },
  // Figma's component is 320px wide; the toast fills its container, so show it at that width.
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'Toast title',
    variant: 'default',
    closeLabel: 'Close',
    onClose: fn(),
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    variant: { control: 'select', options: ['default', 'success', 'warning', 'danger'] },
    closeLabel: { control: 'text' },
  },
} satisfies Meta<typeof Toast>

export default meta
type Story = StoryObj<typeof meta>

/** Figma variant = default. */
export const Default: Story = {}

/** Figma variant = success. */
export const Success: Story = {
  args: { variant: 'success', title: 'Changes saved' },
}

/** Figma variant = warning. */
export const Warning: Story = {
  args: { variant: 'warning', title: 'Storage almost full' },
}

/** Figma variant = danger. */
export const Danger: Story = {
  args: { variant: 'danger', title: 'Upload failed' },
}

/** Figma description = true, with descriptionText. Up to two lines; longer text ends in “…”. */
export const WithDescription: Story = {
  args: {
    variant: 'success',
    title: 'Invite sent',
    description: 'Taylor Owens will get an email with a link to join the project.',
  },
}

/** Code only: a title longer than one line and a description longer than two end in “…”. */
export const LongText: Story = {
  args: {
    title: 'This title is far too long to fit on a single line of the toast',
    description:
      'This description is long enough to need more than the two lines a toast allows, so the end of it is ' +
      'cut off and replaced by an ellipsis instead of making the toast taller.',
  },
}

/** Every Figma variant, with and without a description. */
export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)' }}>
      {(['default', 'success', 'warning', 'danger'] as const).map((variant) => (
        <Toast key={variant} {...args} variant={variant} />
      ))}
      {(['default', 'success', 'warning', 'danger'] as const).map((variant) => (
        <Toast key={`${variant}-description`} {...args} variant={variant} description="Toast description" />
      ))}
    </div>
  ),
}

/** How long a toast stays before it disappears on its own, in milliseconds. */
const DISMISS_AFTER = 5000

const EXAMPLES: Pick<ToastProps, 'variant' | 'title' | 'description'>[] = [
  { variant: 'success', title: 'Changes saved', description: 'Your profile is up to date.' },
  { variant: 'default', title: 'Draft moved to Archive' },
  { variant: 'warning', title: 'Storage almost full', description: 'You’ve used 90% of your space.' },
  { variant: 'danger', title: 'Upload failed', description: 'The file is larger than 10 MB.' },
]

type ShownToast = Pick<ToastProps, 'variant' | 'title' | 'description'> & { id: number }

function ToastDemo() {
  const [toasts, setToasts] = useState<ShownToast[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const elements = useRef(new Map<number, HTMLDivElement>())
  // Where each toast was on screen just before the stack changed, and the moves running now.
  const before = useRef(new Map<number, number>())
  const moves = useRef(new Map<number, Animation>())

  const measure = () => {
    before.current.clear()
    elements.current.forEach((el, id) => before.current.set(id, el.getBoundingClientRect().top))
  }

  // When a toast is added or removed, the others jump to their new places. Start each one where it was and
  // move it to its new place over motion/duration-3, easing in, the same as the new toast's slide, so the
  // stack is pushed up as the new toast comes in.
  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--keel-motion-duration-3'))
    elements.current.forEach((el, id) => {
      moves.current.get(id)?.cancel()
      const from = before.current.get(id)
      const by = from === undefined ? 0 : from - el.getBoundingClientRect().top
      if (!by || reduce) return
      moves.current.set(
        id,
        el.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration, easing: 'ease-in' }),
      )
    })
    before.current.clear()
  }, [toasts])

  const close = useCallback((id: number) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    measure()
    setToasts((shown) => shown.filter((t) => t.id !== id))
  }, [])

  const show = () => {
    const id = nextId.current++
    measure()
    setToasts((shown) => [...shown, { id, ...EXAMPLES[id % EXAMPLES.length] }])
    timers.current.set(
      id,
      setTimeout(() => close(id), DISMISS_AFTER),
    )
  }

  // Clear any timers still running when the story is left.
  useEffect(() => {
    const running = timers.current
    return () => running.forEach(clearTimeout)
  }, [])

  return (
    <>
      <Button onClick={show}>Show toast</Button>
      {/* Bottom right of the screen, 320px wide (Figma's width), toasts spacing/4x (16px) apart.
          New toasts are added at the end, so each one appears below the one before. */}
      <div
        style={{
          position: 'fixed',
          right: 'var(--keel-spacing-4x)',
          bottom: 'var(--keel-spacing-4x)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--keel-spacing-4x)',
          width: 320,
          maxWidth: 'calc(100vw - 2 * var(--keel-spacing-4x))',
        }}
      >
        {toasts.map(({ id, ...toast }) => (
          <div
            key={id}
            ref={(el) => {
              if (el) elements.current.set(id, el)
              else {
                elements.current.delete(id)
                moves.current.delete(id)
              }
            }}
          >
            <Toast {...toast} onClose={() => close(id)} />
          </div>
        ))}
      </div>
    </>
  )
}

/**
 * Code only: press “Show toast” to show one at the bottom right of the screen. Each toast disappears after
 * 5 seconds, or when its close button is pressed. Several toasts stack 16px (spacing/4x) apart, each new one
 * below the ones before: it slides up from the bottom and pushes the others up with it, and when one goes,
 * the ones above move down into its place.
 */
export const TriggerToasts: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  render: () => <ToastDemo />,
}
