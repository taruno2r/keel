import type { Meta, StoryObj } from '@storybook/react-vite'
import { TaskDetail } from './TaskDetail'

const meta = {
  title: 'Prototypes/Task detail',
  // Not a component, so it stays out of the component manifest agents read.
  tags: ['!manifest'],
  component: TaskDetail,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A task in a project tracker, built from Avatar, Badge, Button, Checkbox, Icon, IconButton, Label, Link, ' +
          'Separator, Tabs, TextArea, Toast, Toggle and Tooltip. Tick subtasks (or all of them with “All ' +
          'subtasks”), mark the task as done and reopen it, post a comment (or try posting an empty one), switch to ' +
          'Activity to see everything you did, turn email updates on and off, copy the link, and delete and ' +
          'restore the task. Every action confirms with a toast. While the task is done, its subtasks and comment box ' +
          'are disabled until you reopen it.\n\n' +
          '**Missing from Keel**, found while building it: a **Select** or **Menu** to change the status, ' +
          'assignee or due date in place; a **Dialog** to confirm deleting (here the task can be restored ' +
          'instead); an **Avatar group** for the reviewers; and a **Date picker**. Also, Avatar and the default ' +
          'Badge are filled with surface/card, so they lose their shape on a surface/card background; this page ' +
          'puts the task on surface/page to keep them visible.',
      },
      story: { inline: false, iframeHeight: 900 },
    },
  },
} satisfies Meta<typeof TaskDetail>

export default meta
type Story = StoryObj<typeof meta>

/** A task in progress, with two of five subtasks done and two comments. */
export const InProgress: Story = {
  name: 'In progress',
}

/** Every subtask done and the task marked as done: the subtasks and comment box are disabled until it's reopened. */
export const Done: Story = {
  args: { initialStatus: 'done', allSubtasksDone: true },
}

/** A new task nobody has commented on yet. */
export const NoComments: Story = {
  name: 'No comments yet',
  args: { initialStatus: 'todo', noComments: true },
}
