import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  Icon,
  IconButton,
  Label,
  Link,
  Separator,
  Tabs,
  TextArea,
  Toast,
  Toggle,
  Tooltip,
  type IconName,
  type ToastProps,
} from '../../index'
import './TaskDetail.css'

type Status = 'todo' | 'in-progress' | 'done'
type Person = { name: string; initials: string }
type Comment = { id: number; author: Person; when: string; text: string }
type Event = { id: number; icon: IconName; text: string; when: string }
type Subtask = { id: string; label: string; done: boolean }

const ME: Person = { name: 'Sam Rivera', initials: 'SR' }
const TAYLOR: Person = { name: 'Taylor Owens', initials: 'TO' }
const JORDAN: Person = { name: 'Jordan Lee', initials: 'JL' }
const PRIYA: Person = { name: 'Priya Shah', initials: 'PS' }

const STATUS: Record<Status, { label: string; variant: 'default' | 'accent' | 'success' }> = {
  todo: { label: 'To do', variant: 'default' },
  'in-progress': { label: 'In progress', variant: 'accent' },
  done: { label: 'Done', variant: 'success' },
}

const SUBTASKS: Subtask[] = [
  { id: 'audit', label: 'Audit the current pricing page', done: true },
  { id: 'draft', label: 'Draft the new plan comparison', done: true },
  { id: 'copy', label: 'Review the copy with marketing', done: false },
  { id: 'layout', label: 'Build the responsive layout', done: false },
  { id: 'test', label: 'Run a usability test with five customers', done: false },
]

const COMMENTS: Comment[] = [
  {
    id: 1,
    author: JORDAN,
    when: '2 days ago',
    text: 'I’ve added screenshots of three competitors’ pricing pages to the shared folder.',
  },
  {
    id: 2,
    author: PRIYA,
    when: 'Yesterday',
    text: 'Can we test the yearly billing switch with a few customers before we build it?',
  },
]

const EVENTS: Event[] = [
  { id: 1, icon: 'plus', text: 'Taylor Owens created this task', when: '3 days ago' },
  { id: 2, icon: 'user', text: 'Taylor Owens assigned it to Sam Rivera', when: '3 days ago' },
  { id: 3, icon: 'refresh-cw', text: 'Jordan Lee changed the status to In progress', when: '2 days ago' },
]

/* ---------- Toasts: a stack at the bottom right, like the Toast component's "Trigger toasts" story ---------- */

type ShownToast = Pick<ToastProps, 'variant' | 'title' | 'description'> & { id: number }

/** How long a toast stays before it disappears on its own, in milliseconds. */
const DISMISS_AFTER = 5000

function useToasts() {
  const [toasts, setToasts] = useState<ShownToast[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const elements = useRef(new Map<number, HTMLDivElement>())
  const before = useRef(new Map<number, number>())

  const measure = () => {
    before.current.clear()
    elements.current.forEach((el, id) => before.current.set(id, el.getBoundingClientRect().top))
  }

  // When a toast comes or goes, the others glide to their new places over motion/duration-3, easing in.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--keel-motion-duration-3'))
    elements.current.forEach((el, id) => {
      const from = before.current.get(id)
      const by = from === undefined ? 0 : from - el.getBoundingClientRect().top
      if (by) el.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration, easing: 'ease-in' })
    })
    before.current.clear()
  }, [toasts])

  const close = useCallback((id: number) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    measure()
    setToasts((shown) => shown.filter((t) => t.id !== id))
  }, [])

  const show = useCallback(
    (toast: Omit<ShownToast, 'id'>) => {
      const id = nextId.current++
      measure()
      setToasts((shown) => [...shown, { id, ...toast }])
      timers.current.set(
        id,
        setTimeout(() => close(id), DISMISS_AFTER),
      )
    },
    [close],
  )

  useEffect(() => {
    const running = timers.current
    return () => running.forEach(clearTimeout)
  }, [])

  const stack = (
    <div className="proto-task__toasts">
      {toasts.map(({ id, ...toast }) => (
        <div
          key={id}
          ref={(el) => {
            if (el) elements.current.set(id, el)
            else elements.current.delete(id)
          }}
        >
          <Toast {...toast} onClose={() => close(id)} />
        </div>
      ))}
    </div>
  )
  return { show, stack }
}

/* ---------- The prototype ---------- */

export interface TaskDetailProps {
  /** The task's status to start with. */
  initialStatus?: Status
  /** Start with every subtask done. */
  allSubtasksDone?: boolean
  /** Start with no comments, to see the empty state. */
  noComments?: boolean
}

/**
 * Prototype: a task in a project tracker. Tick subtasks (or all of them at once), mark the task as done and
 * reopen it, post a comment, switch between comments and activity, turn email updates on and off, copy the
 * task's link, and delete and restore the task. Every action confirms with a toast and is added to Activity.
 */
export function TaskDetail({ initialStatus = 'in-progress', allSubtasksDone = false, noComments = false }: TaskDetailProps) {
  const [status, setStatus] = useState<Status>(initialStatus)
  const [subtasks, setSubtasks] = useState<Subtask[]>(() =>
    SUBTASKS.map((s) => ({ ...s, done: allSubtasksDone || s.done })),
  )
  const [comments, setComments] = useState<Comment[]>(noComments ? [] : COMMENTS)
  const [events, setEvents] = useState<Event[]>(EVENTS)
  const [tab, setTab] = useState('comments')
  const [draft, setDraft] = useState('')
  const [draftError, setDraftError] = useState<string>()
  const [emailUpdates, setEmailUpdates] = useState(true)
  const [deleted, setDeleted] = useState(false)
  const nextId = useRef(100)
  const { show, stack } = useToasts()
  const ids = useId()

  const log = (icon: IconName, text: string) =>
    setEvents((all) => [...all, { id: nextId.current++, icon, text: `${ME.name} ${text}`, when: 'Just now' }])

  const doneCount = subtasks.filter((s) => s.done).length
  const allDone = doneCount === subtasks.length
  const someDone = doneCount > 0 && !allDone
  // A done task is closed: its subtasks and comments are locked until it's reopened.
  const locked = status === 'done'

  const setSubtask = (id: string, done: boolean) => {
    const next = subtasks.map((s) => (s.id === id ? { ...s, done } : s))
    setSubtasks(next)
    const label = subtasks.find((s) => s.id === id)!.label
    log(done ? 'check' : 'minus', `${done ? 'completed' : 'reopened'} “${label}”`)
    if (done && next.every((s) => s.done)) show({ variant: 'success', title: 'All subtasks done', description: 'You can mark the task as done.' })
  }

  const setAllSubtasks = () => {
    setSubtasks((all) => all.map((s) => ({ ...s, done: !allDone })))
    log(allDone ? 'minus' : 'check', allDone ? 'reopened every subtask' : 'completed every subtask')
    if (!allDone) show({ variant: 'success', title: 'All subtasks done', description: 'You can mark the task as done.' })
  }

  const toggleDone = () => {
    if (status === 'done') {
      setStatus('in-progress')
      log('refresh-cw', 'reopened the task')
      show({ title: 'Task reopened' })
      return
    }
    setStatus('done')
    setDraftError(undefined)
    log('circle-check', 'changed the status to Done')
    const open = subtasks.length - doneCount
    if (open) show({ variant: 'warning', title: 'Marked as done', description: `${open} subtask${open > 1 ? 's are' : ' is'} still open.` })
    else show({ variant: 'success', title: 'Task marked as done' })
  }

  const copyLink = () => {
    // The clipboard can be blocked (in Storybook's frame, for example); the toast shows either way.
    navigator.clipboard?.writeText(`https://example.com/tasks/KEEL-142`).catch(() => {})
    show({ title: 'Link copied' })
  }

  const remove = () => {
    setDeleted(true)
    show({ variant: 'danger', title: 'Task deleted', description: 'You can restore it from this page.' })
  }

  const restore = () => {
    setDeleted(false)
    log('refresh-cw', 'restored the task')
    show({ variant: 'success', title: 'Task restored' })
  }

  const postComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.trim()) {
      setDraftError('Write a comment first.')
      document.getElementById(`${ids}-comment`)?.focus()
      return
    }
    setComments((all) => [...all, { id: nextId.current++, author: ME, when: 'Just now', text: draft.trim() }])
    log('mail', 'commented')
    setDraft('')
    setDraftError(undefined)
    show({ variant: 'success', title: 'Comment posted' })
  }

  const setEmail = (on: boolean) => {
    setEmailUpdates(on)
    show({ title: on ? 'Email updates on' : 'Email updates off', description: on ? 'We’ll email you when this task changes.' : undefined })
  }

  if (deleted) {
    return (
      <main className="proto-task">
        <div className="proto-task__card proto-task__deleted" role="status">
          <Icon name="trash-2" size="large" />
          <h1 className="proto-task__title">Task deleted</h1>
          <p className="proto-task__muted">“Redesign the pricing page” and its comments were deleted.</p>
          <Button onClick={restore}>Restore task</Button>
        </div>
        {stack}
      </main>
    )
  }

  const tabs = [
    { value: 'comments', label: `Comments (${comments.length})` },
    { value: 'activity', label: `Activity (${events.length})` },
  ].map((item) => ({ ...item, id: `${ids}-tab-${item.value}`, controls: `${ids}-panel-${item.value}` }))

  return (
    <main className="proto-task">
      <article className="proto-task__card" aria-labelledby={`${ids}-title`}>
        {/* Header */}
        <header className="proto-task__header">
          <nav aria-label="Breadcrumb" className="proto-task__muted">
            <Link href="#">Website redesign</Link> / KEEL-142
          </nav>
          <div className="proto-task__heading">
            <h1 id={`${ids}-title`} className="proto-task__title">
              Redesign the pricing page
            </h1>
            <div className="proto-task__actions">
              <Tooltip content="Copy link to this task" placement="bottom">
                <IconButton iconName="copy" label="Copy link" variant="ghost" onClick={copyLink} />
              </Tooltip>
              <Tooltip content="Delete this task" placement="bottom">
                <IconButton iconName="trash-2" label="Delete task" variant="ghost" onClick={remove} />
              </Tooltip>
              <Button
                variant={status === 'done' ? 'secondary' : 'primary'}
                iconLeft={status === 'done' ? 'refresh-cw' : 'check'}
                onClick={toggleDone}
              >
                {status === 'done' ? 'Reopen' : 'Mark as done'}
              </Button>
            </div>
          </div>
          <div className="proto-task__badges">
            <Badge label={STATUS[status].label} variant={STATUS[status].variant} />
            <Badge label="High priority" variant="danger" />
          </div>
        </header>

        {/* Main column */}
        <div className="proto-task__main">
          <section aria-labelledby={`${ids}-description`} className="proto-task__section">
            <h2 id={`${ids}-description`} className="proto-task__heading-2">
              Description
            </h2>
            <p className="proto-task__body">
              Customers find our three plans hard to compare. Redesign the pricing page so the differences are clear
              at a glance, add yearly billing, and keep the page fast on mobile.
            </p>
          </section>

          <section aria-labelledby={`${ids}-subtasks`} className="proto-task__section">
            <div className="proto-task__row">
              <h2 id={`${ids}-subtasks`} className="proto-task__heading-2">
                Subtasks
              </h2>
              <span className="proto-task__muted">
                {doneCount} of {subtasks.length} done
              </span>
            </div>
            {locked && <p className="proto-task__muted">This task is done. Reopen it to change its subtasks.</p>}
            <Checkbox
              label="All subtasks"
              checked={allDone}
              indeterminate={someDone}
              disabled={locked}
              onChange={setAllSubtasks}
            />
            <div className="proto-task__subtasks">
              {subtasks.map((s) => (
                <Checkbox
                  key={s.id}
                  label={s.label}
                  checked={s.done}
                  disabled={locked}
                  onChange={(e) => setSubtask(s.id, e.target.checked)}
                />
              ))}
            </div>
          </section>

          <Separator />

          <section className="proto-task__section" aria-label="Discussion">
            {/* A plain wrapper takes the column's full width, so Tabs keeps its own hugged width, as in Figma. */}
            <div>
              <Tabs aria-label="Discussion" items={tabs} value={tab} onChange={setTab} />
            </div>

            <div role="tabpanel" id={`${ids}-panel-comments`} aria-labelledby={`${ids}-tab-comments`} hidden={tab !== 'comments'}>
              <div className="proto-task__section">
                {comments.length ? (
                  <ol className="proto-task__list">
                    {comments.map((c) => (
                      <li key={c.id} className="proto-task__comment">
                        <Avatar fallback={c.author.initials} alt={c.author.name} />
                        <div>
                          <p className="proto-task__author">
                            {c.author.name} <span className="proto-task__when">{c.when}</span>
                          </p>
                          <p className="proto-task__small">{c.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="proto-task__muted">No comments yet.{!locked && ' Start the conversation below.'}</p>
                )}
                <form className="proto-task__comment-form" onSubmit={postComment} noValidate>
                  <TextArea
                    id={`${ids}-comment`}
                    label="Add a comment"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value)
                      if (e.target.value.trim()) setDraftError(undefined)
                    }}
                    error={draftError}
                    disabled={locked}
                    description={locked ? 'This task is done. Reopen it to add a comment.' : undefined}
                  />
                  <div>
                    <Button type="submit" disabled={locked}>
                      Comment
                    </Button>
                  </div>
                </form>
              </div>
            </div>

            <div role="tabpanel" id={`${ids}-panel-activity`} aria-labelledby={`${ids}-tab-activity`} hidden={tab !== 'activity'}>
              <ol className="proto-task__list">
                {[...events].reverse().map((e) => (
                  <li key={e.id} className="proto-task__event">
                    <Icon name={e.icon} size="small" />
                    <p className="proto-task__small">
                      {e.text} <span className="proto-task__when">{e.when}</span>
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        {/* Details sidebar */}
        <aside className="proto-task__aside" aria-label="Details">
          <dl className="proto-task__details">
            <div>
              <dt>Assignee</dt>
              <dd className="proto-task__person">
                <Avatar fallback={ME.initials} alt="" />
                {ME.name}
              </dd>
            </div>
            <div>
              <dt>Reviewers</dt>
              <dd className="proto-task__people">
                {[TAYLOR, PRIYA].map((p) => (
                  <Tooltip key={p.name} content={p.name}>
                    {/* Focusable so keyboard users can see the name too. */}
                    <span tabIndex={0} className="proto-task__focusable">
                      <Avatar fallback={p.initials} alt={p.name} />
                    </span>
                  </Tooltip>
                ))}
              </dd>
            </div>
            <div>
              <dt>Due date</dt>
              <dd className="proto-task__person">
                <Icon name="calendar" size="small" />
                Friday, 18 December
              </dd>
            </div>
            <div>
              <dt>Labels</dt>
              <dd className="proto-task__badges">
                <Badge label="Design" />
                <Badge label="Web" />
              </dd>
            </div>
          </dl>
          <Separator />
          <div className="proto-task__setting">
            <Label htmlFor={`${ids}-email`} label="Email me about changes" />
            <Toggle id={`${ids}-email`} checked={emailUpdates} onChange={(e) => setEmail(e.target.checked)} />
          </div>
        </aside>
      </article>
      {stack}
    </main>
  )
}
