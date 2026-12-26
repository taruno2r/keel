import type { HTMLAttributes } from 'react'
import './Breadcrumbs.css'

/** One page in the trail: Figma's private `.Breadcrumb`, placed in the `Items` slot. */
export interface BreadcrumbsItem {
  /** Figma `label` on `.Breadcrumb`: the page's name, as its own page title says it, like “Settings”. */
  label: string
  /**
   * Code only: where the item links to. Needed on every item but the last: the last item is the current page,
   * which isn't a link, so its `href` is ignored.
   */
  href?: string
}

/**
 * `...rest` goes to the `<nav>`. `children` is left out: the trail comes from `items`.
 */
export interface BreadcrumbsProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /**
   * Figma `Items` (a slot for 2 to 5 `.Breadcrumb`): the pages from the top level down to the current page.
   * The last item is the current page (Figma `currentPage` = true on the last `.Breadcrumb`).
   */
  items: BreadcrumbsItem[]
  /** Code only: the navigation's accessible name. Defaults to “Breadcrumb”. */
  'aria-label'?: string
}

/**
 * Use breadcrumbs to show where a page sits in a hierarchy and to let people go back up it, like
 * Projects / Keel / Settings. Put them at the top of the page, above its title, with 2 to 5 items from the
 * top level down to the current page, which comes last and isn’t a link. Name each item as its page’s title
 * names it. Don’t use breadcrumbs for steps in a flow or to show history; for moving between sections of the
 * same page, use tabs instead.
 */
export function Breadcrumbs({ items, className, 'aria-label': ariaLabel = 'Breadcrumb', ...rest }: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel} className={['keel-breadcrumbs', className].filter(Boolean).join(' ')} {...rest}>
      <ol className="keel-breadcrumbs__list">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1
          return (
            <li key={`${index}-${item.label}`} className="keel-breadcrumbs__item">
              {isCurrent ? (
                <span className="keel-breadcrumbs__current" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <>
                  <a className="keel-breadcrumbs__link" href={item.href}>
                    {item.label}
                  </a>
                  {/* Figma's "Divider": decorative, the list already tells screen readers about the order. */}
                  <span className="keel-breadcrumbs__divider" aria-hidden="true">
                    /
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
