import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Separator } from '../Separator'
import './Header.css'

/** One link in the header: Figma's private `.HeaderLink`, placed in the `Navigation Links` slot. */
export interface HeaderLinkItem {
  /** Figma `label` on `.HeaderLink`: the page's name, a word or two, like “Work”. */
  label: string
  /** Code only: where the link goes. Figma draws the look, not the link target. */
  href: string
  /**
   * Figma `currentPage` on `.HeaderLink`: the page people are on. Its label is underlined, as on hover, and
   * screen readers hear it as the current page (`aria-current="page"`). Set it on one link at most.
   */
  currentPage?: boolean
}

/**
 * `...rest` goes to the `<header>`. `children` is left out: the content comes from `logo`, `links` and
 * `actions`. Figma's `showLogo` and `showActions` aren't props: leave out `logo` or `actions` instead.
 */
export interface HeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /**
   * Figma `Logo` (a slot): the logo or site name at the start, like an `<img>` or an SVG. It links to
   * `logoHref`. Give it an accessible name, like the `<img>`'s `alt`, or set `logoLabel`. Leave it out for no
   * logo (Figma `showLogo` off).
   */
  logo?: ReactNode
  /** Code only: where the logo links to. Defaults to `/`, the home page (Figma annotation). */
  logoHref?: string
  /**
   * Code only: the logo link's accessible name, like “Keel home”, for a logo that has none of its own (an SVG
   * without a title). Not visible.
   */
  logoLabel?: string
  /**
   * Figma `Navigation Links` (a slot for 1 to 4 `.HeaderLink`): the main pages, in order. Mark the page people
   * are on with `currentPage`. Code doesn't enforce the 1 to 4 limit.
   */
  links: HeaderLinkItem[]
  /**
   * Same as Figma `linksPosition`: `start` puts the links right after the logo, `end` puts them at the end,
   * before any `actions`, with the logo staying at the start. Defaults to `start`.
   */
  linksPosition?: 'start' | 'end'
  /**
   * Figma `Other Actions` (a slot for up to 4 Button and IconButton): actions at the end, like contact or
   * share buttons. Leave it out for none (Figma `showActions` off). Code doesn't enforce the limit of 4.
   */
  actions?: ReactNode
  /** Code only: the links' name for screen readers (a navigation landmark). Defaults to “Main”. Not visible. */
  linksLabel?: string
  /**
   * The widest the content gets, in pixels. Defaults to `1152`, Keel's page column. Past it the content stays
   * centred while the separator under it still runs edge to edge, so the content lines up with the page's
   * column. Pass another width for a different column, or `null` for content that spans the full width. Code
   * only: in Figma the Layout layer has a max width of 1152px, as its annotation says.
   */
  maxContentWidth?: number | null
}

/**
 * Use the header at the top of every page, for the `logo`, `links` to the main pages of the site and up to 4
 * `actions`, like Home, Work and Writing with a contact button. Use 1 to 4 links with labels of a word or
 * two, and mark the page people are on with `currentPage`. The logo goes back to the home page; give it an
 * accessible name. Its content is 1152px wide at most, Keel's page column, so it lines up with the page; pass
 * `maxContentWidth` for another column. For links at the end of the page, like Privacy and Terms, use the footer
 * instead; to move between sections of the same page, use tabs.
 */
export function Header({
  logo,
  logoHref = '/',
  logoLabel,
  links,
  linksPosition = 'start',
  actions,
  linksLabel = 'Main',
  maxContentWidth = 1152,
  className,
  style,
  ...rest
}: HeaderProps) {
  const vars = {
    '--keel-header-max-content-width': maxContentWidth === null ? 'none' : `${maxContentWidth}px`,
    ...style,
  } as CSSProperties
  return (
    <header
      className={['keel-header', `keel-header--links-${linksPosition}`, className].filter(Boolean).join(' ')}
      style={vars}
      {...rest}
    >
      {/* Figma "Layout": the content, up to maxContentWidth wide and centred. */}
      <div className="keel-header__layout">
        <div className="keel-header__start">
          {logo != null && logo !== false && (
            <a className="keel-header__logo" href={logoHref} aria-label={logoLabel}>
              {logo}
            </a>
          )}
          <nav aria-label={linksLabel} className="keel-header__nav">
            <ul className="keel-header__links">
              {links.map((link, index) => (
                <li key={`${index}-${link.label}`} className="keel-header__item">
                  <a
                    className={['keel-header__link', link.currentPage && 'keel-header__link--current']
                      .filter(Boolean)
                      .join(' ')}
                    href={link.href}
                    aria-current={link.currentPage ? 'page' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {actions != null && actions !== false && <div className="keel-header__actions">{actions}</div>}
      </div>
      {/* Figma's Separator along the bottom edge: decoration, the header landmark already ends here. */}
      <Separator className="keel-header__separator" aria-hidden="true" />
    </header>
  )
}
