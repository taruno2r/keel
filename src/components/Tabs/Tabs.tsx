import { useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react'
import './Tabs.css'

/** One tab: Figma's private `.Tab`, placed in the `Tab Items` slot. */
export interface TabsItem {
  /** Code only: which tab this is. `Tabs` selects the tab whose `value` matches its own `value`. */
  value: string
  /** Figma `label` on `.Tab`: the tab's text. Keep it short, one or two words, like “Overview”. */
  label: string
  /** Code only: the tab button's `id`, for its panel's `aria-labelledby`. */
  id?: string
  /** Code only: the `id` of the panel this tab shows, set as the tab's `aria-controls`. */
  controls?: string
}

/**
 * `...rest` goes to the `<div role="tablist">`. Give it an `aria-label` (or `aria-labelledby`) that says what
 * the tabs are for, like “Project”. `onChange` and `defaultValue` are the tabs’ own, so the div's are left out,
 * and so is `children`: the tabs come from `items`.
 */
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** Figma `Tab Items` (a slot for 2 to 5 `.Tab`): the tabs, left to right. */
  items: TabsItem[]
  /**
   * Code only: the `value` of the selected tab (Figma's `selected` on `.Tab`). Use with `onChange`; use
   * `defaultValue` instead to let the tabs manage themselves.
   */
  value?: string
  /** Code only: the `value` of the tab selected at first. Defaults to the first tab. */
  defaultValue?: string
  /** Code only: called with the `value` of the tab that gets selected, by a click or the arrow keys. */
  onChange?: (value: string) => void
}

const NEXT_KEYS: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
}

/**
 * Use tabs to move between panels of related content in the same place, like a project’s overview, files
 * and settings, so only one panel shows at a time. Use 2 to 5 tabs with short labels. Don’t use tabs to
 * move through steps in order or to go to another page. Show the selected tab’s panel right below the
 * tabs, and give the tabs an `aria-label` that says what they’re for.
 */
export function Tabs({ items, value, defaultValue, onChange, className, onKeyDown, ...rest }: TabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [own, setOwn] = useState(defaultValue ?? items[0]?.value)
  const selected = value !== undefined ? value : own

  const select = (next: string) => {
    if (next === selected) return
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }

  // Keyboard (WAI-ARIA tabs, automatic activation): the arrow keys, Home and End move focus to another tab
  // and select it, so its panel shows straight away. Focus never sits on an unselected tab, which is why
  // Figma draws focused only with selected = true.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    const move = NEXT_KEYS[event.key]
    if (!move || event.defaultPrevented) return
    const index = tabRefs.current.findIndex((tab) => tab === document.activeElement)
    if (index === -1) return
    event.preventDefault()
    const next = move(index, items.length)
    tabRefs.current[next]?.focus()
    select(items[next].value)
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={['keel-tabs', className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {items.map((item, index) => {
        const isSelected = item.value === selected
        return (
          <button
            key={item.value}
            ref={(element) => {
              tabRefs.current[index] = element
            }}
            type="button"
            role="tab"
            id={item.id}
            aria-controls={item.controls}
            aria-selected={isSelected}
            // Only the selected tab is in the Tab order; the arrow keys move between the tabs.
            tabIndex={isSelected ? 0 : -1}
            className={['keel-tabs__tab', isSelected && 'keel-tabs__tab--selected'].filter(Boolean).join(' ')}
            onClick={() => select(item.value)}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
