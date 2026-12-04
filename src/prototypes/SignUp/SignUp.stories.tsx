import type { Meta, StoryObj } from '@storybook/react-vite'
import { SignUp } from './SignUp'

const meta = {
  title: 'Prototypes/Sign up',
  // Not a component, so it stays out of the component manifest agents read.
  tags: ['!manifest'],
  component: SignUp,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A sign-up form built from TextField and Button. Press “Create account” with the fields empty or wrong to ' +
          'see errors, fix them to see the errors clear, then submit to see the confirmation.',
      },
    },
  },
} satisfies Meta<typeof SignUp>

export default meta
type Story = StoryObj<typeof meta>

/** An empty form, as people first see it. */
export const Empty: Story = {}

/** “Create account” pressed with a missing name and a mistyped email. */
export const WithErrors: Story = {
  name: 'With errors',
  args: { initialValues: { email: 'sam@example' }, initiallySubmitted: true },
}

/** Filled in and ready to submit. */
export const Filled: Story = {
  args: { initialValues: { name: 'Sam Rivera', email: 'sam@example.com' } },
}
