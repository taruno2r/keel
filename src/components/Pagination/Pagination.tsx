import { useEffect, useRef, useState, type HTMLAttributes } from 'react'
import { Button } from '../Button'
import './Pagination.css'

/**
 * `...rest` goes to the `<nav>`. `onChange` and `defaultValue` are the pagination's own, so the nav's are left
 * out, and so is `children`: the pages come from `pageCount`.
 */
export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'defaultValue' | 'children'> {
  /**
   * Figma `Pages` (a slot for 2 to 5 `.PageItem`): how many pages there are, numbered from 1 (Figma's
   * `pageNumber` on each `.PageItem`). Pagination is for short lists: 2 to 5 pages, with no “…”.
   */
  pageCount: number
  /**
   * Code only: the current page, from 1 (Figma's `currentPage` on one `.PageItem`). Use with `onChange`; use
   * `defaultPage` instead to let the pagination manage itself.
   */
  page?: number
  /** Code only: the page that's current at first. Defaults to 1. */
  defaultPage?: number
  /** Code only: called with the page to show, from a page number, Prev or Next. The current page isn't a button, so it never calls this. */
  onChange?: (page: number) => void
  /** Code only: the navigation's accessible name. Defaults to “Pagination”; name what it pages through if there's more than one. */
  'aria-label'?: string
}

const clamp = (value: number, count: number) => Math.min(Math.max(1, Math.round(value)), Math.max(1, count))

/**
 * Use pagination to move through a short list or table that's split into pages, like a table of 40 rows shown
 * 10 at a time. It takes 2 to 5 pages; for a longer list, show more on each page or let people filter it. To
 * move through the steps of a form, use buttons instead, and to go back up a hierarchy, use breadcrumbs. Put it
 * right below what it pages through.
 */
export function Pagination({
  pageCount,
  page,
  defaultPage = 1,
  onChange,
  className,
  'aria-label': ariaLabel = 'Pagination',
  ...rest
}: PaginationProps) {
  const [own, setOwn] = useState(defaultPage)
  const current = clamp(page !== undefined ? page : own, pageCount)
  const navRef = useRef<HTMLElement>(null)
  const currentRef = useRef<HTMLSpanElement>(null)
  // Set when the pagination itself changes the page. The page that was clicked becomes the current page, which
  // isn't a button, and Prev or Next can become disabled: either way focus would be lost to the document, so it
  // moves to the current page instead (not in the Tab order, and with no focus look: Figma draws none). The next
  // Tab goes on from there.
  const refocus = useRef(false)

  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    const active = document.activeElement
    const lost = !navRef.current?.contains(active) || (active instanceof HTMLButtonElement && active.disabled)
    if (lost) currentRef.current?.focus()
  }, [current])

  const go = (next: number) => {
    const target = clamp(next, pageCount)
    if (target === current) return
    refocus.current = true
    if (page === undefined) setOwn(target)
    onChange?.(target)
  }

  const pages = Array.from({ length: Math.max(0, pageCount) }, (_, index) => index + 1)

  return (
    <nav ref={navRef} aria-label={ariaLabel} className={['keel-pagination', className].filter(Boolean).join(' ')} {...rest}>
      {/* Figma prevDisabled = true on the first page. */}
      <Button variant="ghost" size="small" iconLeft="chevron-left" disabled={current <= 1} onClick={() => go(current - 1)}>
        Prev
      </Button>
      <ol className="keel-pagination__pages">
        {pages.map((number) => {
          const isCurrent = number === current
          return (
            <li key={number}>
              {isCurrent ? (
                // Figma currentPage = true: drawn only with State = default, so it isn't interactive (like the
                // current page in Breadcrumbs). Screen readers hear “Page 2, current page”.
                <span
                  ref={currentRef}
                  tabIndex={-1}
                  className="keel-pagination__page keel-pagination__page--current"
                  aria-current="page"
                >
                  {/* A span can't take an aria-label, so “Page” is visually hidden text instead. */}
                  <span className="keel-pagination__hidden">Page </span>
                  {number}
                </span>
              ) : (
                <button
                  type="button"
                  className="keel-pagination__page"
                  aria-label={`Page ${number}`}
                  onClick={() => go(number)}
                >
                  {number}
                </button>
              )}
            </li>
          )
        })}
      </ol>
      {/* Figma nextDisabled = true on the last page. */}
      <Button variant="ghost" size="small" iconRight="chevron-right" disabled={current >= pageCount} onClick={() => go(current + 1)}>
        Next
      </Button>
    </nav>
  )
}
