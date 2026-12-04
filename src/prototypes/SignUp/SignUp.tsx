import { useState, type FormEvent } from 'react'
import { Button, Icon, TextField } from '../../index'
import './SignUp.css'

type Values = { name: string; email: string }
type Errors = Partial<Record<keyof Values, string>>

const validate = ({ name, email }: Values): Errors => {
  const errors: Errors = {}
  if (!name.trim()) errors.name = 'Enter your full name.'
  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter an email address like name@example.com.'
  return errors
}

export interface SignUpProps {
  /** Values to start with, to set up a scenario. */
  initialValues?: Partial<Values>
  /** Start as if “Create account” was already pressed, so any errors show straight away. */
  initiallySubmitted?: boolean
}

/**
 * Prototype: a sign-up form. Checks the fields when you press “Create account”, then re-checks
 * them as you type so errors clear as soon as they're fixed. Moves focus to the first field
 * with an error, and confirms once both fields are valid.
 */
export function SignUp({ initialValues, initiallySubmitted = false }: SignUpProps) {
  const [values, setValues] = useState<Values>({ name: '', email: '', ...initialValues })
  const [submitted, setSubmitted] = useState(initiallySubmitted)
  const [done, setDone] = useState(false)
  const errors = submitted ? validate(values) : {}

  const update = (field: keyof Values) => (value: string) => setValues((v) => ({ ...v, [field]: value }))

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    const found = validate(values)
    const first = (Object.keys(values) as (keyof Values)[]).find((field) => found[field])
    if (first) document.getElementById(`signup-${first}`)?.focus()
    else setDone(true)
  }

  const startAgain = () => {
    setValues({ name: '', email: '' })
    setSubmitted(false)
    setDone(false)
  }

  return (
    <main className="proto-signup">
      <div className="proto-signup__card">
        {done ? (
          <div className="proto-signup__done" role="status">
            <Icon name="circle-check" size="large" color="var(--keel-color-icon-success)" />
            <h1 className="proto-signup__title">You’re all set, {values.name.trim().split(' ')[0]}</h1>
            <p className="proto-signup__text">We’ve sent a confirmation link to {values.email.trim()}.</p>
            <Button variant="secondary" onClick={startAgain}>
              Start again
            </Button>
          </div>
        ) : (
          <form className="proto-signup__form" onSubmit={onSubmit} noValidate>
            <div>
              <h1 className="proto-signup__title">Create your account</h1>
              <p className="proto-signup__text">It takes less than a minute.</p>
            </div>
            <TextField
              id="signup-name"
              label="Full name"
              required
              autoComplete="name"
              value={values.name}
              onChange={(e) => update('name')(e.target.value)}
              error={errors.name}
            />
            <TextField
              id="signup-email"
              label="Email address"
              required
              type="email"
              autoComplete="email"
              description="We’ll only use this to send your confirmation link."
              value={values.email}
              onChange={(e) => update('email')(e.target.value)}
              error={errors.email}
            />
            <Button type="submit" size="medium">
              Create account
            </Button>
          </form>
        )}
      </div>
    </main>
  )
}
