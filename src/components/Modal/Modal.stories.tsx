import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Button } from '../Button'
import { Modal, type ModalProps } from './Modal'

/**
 * Opens the modal from a button, and closes it from its actions, close button or Escape, like an app would.
 * `open` lives in the story's args, so the `open` control and the modal stay in step both ways.
 */
function ModalStory(args: ModalProps) {
  const [, updateArgs] = useArgs<ModalProps>()
  const close = () => updateArgs({ open: false })
  return (
    <>
      <Button variant="secondary" onClick={() => updateArgs({ open: true })}>
        Open modal
      </Button>
      <Modal
        {...args}
        onPrimaryAction={() => {
          args.onPrimaryAction()
          close()
        }}
        onSecondaryAction={() => {
          args.onSecondaryAction?.()
          close()
        }}
        onClose={() => {
          args.onClose?.()
          close()
        }}
      />
    </>
  )
}

const meta = {
  title: 'Components/Overlays/Modal',
  component: Modal,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Use a modal to ask people to confirm or decide something before they carry on, like discarding ' +
          'unsaved changes or deleting a project. A modal blocks the page until people choose, so keep it for ' +
          'decisions that can’t wait; for a message that needs no answer, use an alert or a toast instead. ' +
          'Write the `title` as a short question or statement, label the `primaryAction` with what will happen ' +
          '(“Delete project”) and the `secondaryAction` with how to back out (“Cancel”). Hide the close button ' +
          'only when people must choose one of the actions.',
      },
      // A modal covers the whole page it's on, so each story on the docs page gets its own frame.
      story: { inline: false, iframeHeight: 320 },
    },
  },
  render: ModalStory,
  args: {
    open: true,
    title: 'Discard changes?',
    description: 'Your edits to this project haven’t been saved and will be lost.',
    primaryAction: 'Discard',
    secondaryAction: 'Cancel',
    showCloseButton: true,
    closeLabel: 'Close',
    onPrimaryAction: fn(),
    onSecondaryAction: fn(),
    onClose: fn(),
  },
  argTypes: {
    open: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    primaryAction: { control: 'text' },
    secondaryAction: { control: 'text' },
    showCloseButton: { control: 'boolean' },
    closeLabel: { control: 'text' },
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Figma Modal with its defaults: title, description, close button and both actions. Clicking the overlay
 * doesn't close it; the buttons, the close button and Escape do.
 */
export const Default: Story = {}

/**
 * Figma showCloseButton = false: people must choose one of the actions. Escape and clicking the overlay do
 * nothing.
 */
export const WithoutCloseButton: Story = {
  args: {
    showCloseButton: false,
    title: 'Accept the updated terms?',
    description: 'You need to accept the new terms of service to keep using your account.',
    primaryAction: 'Accept',
    secondaryAction: 'Sign out',
  },
}

/** Figma showSecondaryAction = false: one action only. */
export const WithoutSecondaryAction: Story = {
  args: {
    secondaryAction: undefined,
    title: 'Project shared',
    description: 'Taylor Owens can now view and edit this project.',
    primaryAction: 'Done',
  },
}

/** Code only: a title longer than two lines ends in “…”; the description wraps. */
export const LongText: Story = {
  args: {
    title: 'Delete the project “Quarterly planning for the north region” and everything in it, for everyone?',
    description:
      'All files, comments and history in this project will be deleted for everyone who has access to it. ' +
      'People you shared it with will lose access straight away, and this can’t be undone.',
    primaryAction: 'Delete project',
  },
}

/** Code only: on a screen narrower than 400px the modal leaves 16px on each side. */
export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
}
