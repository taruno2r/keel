import { useState, type CSSProperties, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react'
import { Badge, type BadgeProps } from '../Badge'
import './Card.css'

/** The Keel spacing tokens (`--keel-spacing-*`), for `padding`. */
export type CardSpacing = '0' | '1x' | '2x' | '3x' | '4x' | '5x' | '6x' | '8x' | '10x' | '12x' | '16x'

/** The Keel radius tokens (`--keel-border-radius-*`), for `radius`. */
export type CardRadius = 'none' | 'sm' | 'md' | 'lg' | 'xlg' | 'max'

/**
 * `...rest` goes to the card's outer element: an `<a>` when `href` is set, a `<button>` when `onClick` is set,
 * and a `<div>` otherwise. HTML's `title` attribute is replaced by the card's visible `title`.
 */
export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onClick'> {
  /** Same as Figma `title`: the card's heading. Up to two lines, then it ends in “…”. */
  title: string
  /**
   * Figma `eyebrow` and `showEyebrow`: one short line above the title, like a date (“July 2026”), a type
   * (“Case study”) or a reading time (“5 min read”). Passing it shows it. Up to two lines, then it ends in “…”.
   * Screen readers hear it after the title, since the title comes first in the HTML.
   */
  eyebrow?: string
  /**
   * With `eyebrow`, when it's a date: the date in machine-readable form, like `2026-07` or `2026-07-14`. The
   * eyebrow then renders as `<time datetime="…">`. Not visible, so not in Figma.
   */
  eyebrowDateTime?: string
  /**
   * Figma `description` and `showDescription`: the text under the title. Passing it shows it; leave it out
   * for a title-only card. Any length.
   */
  description?: string
  /** Same as Figma `orientation`: `vertical` puts the image above the text, `horizontal` beside it. */
  orientation?: 'vertical' | 'horizontal'
  /**
   * Figma `showImage` (the Image layer's fill): the image’s URL. Passing it shows the image, at 2:1 and
   * cropped to fill; leave it out for a text-only card. If it fails to load, the image area stays, empty.
   */
  image?: string
  /**
   * The image’s text for screen readers. Leave it empty (the default) when the image is decorative and the
   * title says it all. Not visible, so not in Figma.
   */
  imageAlt?: string
  /**
   * Figma `showBadge` and the exposed Badge’s `label`: the badge above the title. Passing it shows it.
   */
  badge?: string
  /** Figma’s exposed Badge `variant`. Defaults to `default`, as Figma draws it. */
  badgeVariant?: BadgeProps['variant']
  /**
   * Figma `showActions` and the `Actions` slot (for Button, IconButton or Link): the actions at the bottom.
   * Figma draws a `size="medium"` Button; pass the size, since Button defaults to `small`. The slot fills the
   * card’s width, so a Button with `width="100%"` stretches across it. Not shown on a clickable card (with `href` or `onClick`): something clickable can’t sit inside another, so
   * a warning says so in development.
   */
  actions?: ReactNode
  /**
   * Figma `customContent` and the `Children` slot: anything else the card holds, between the text and the
   * actions. Passing it shows it. Inside a card with `onClick` (a `<button>`), keep it to text-level elements.
   */
  children?: ReactNode
  /** Same as Figma `showBorder`: the subtle border around the card. Defaults to `true`. */
  showBorder?: boolean
  /**
   * Makes the whole card a link to this address, with hover, press and focus (Figma `State`). Code only: Figma
   * draws the states and an annotation says when they apply.
   */
  href?: string
  /** With `href`: where to open the link, like `_blank`. */
  target?: string
  /** With `href`: the link’s relationship, like `noopener`. */
  rel?: string
  /**
   * Makes the whole card a button, with hover, press and focus (Figma `State`). Code only, like `href`;
   * ignored when `href` is set.
   */
  onClick?: MouseEventHandler<HTMLElement>
  /**
   * The spacing token for the padding on all four sides, like `2x` for `--keel-spacing-2x`. Defaults to `4x`.
   * Code only: in Figma the designer sets the padding to a spacing variable, as its annotation says.
   */
  padding?: CardSpacing
  /**
   * The radius token for the corners, like `lg` for `--keel-border-radius-lg`. The border and focus ring
   * follow it. Defaults to `xlg`. Code only: in Figma the designer sets the radius to a radius variable, as its
   * annotation says.
   */
  radius?: CardRadius
  /**
   * The title’s heading level, for screen readers moving between headings. Defaults to `3`. In a card with
   * `onClick` the title is plain text, since a button can’t hold a heading. Not visible, so not in Figma.
   */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

/**
 * Use a card to group a short summary of one thing, like an article, a product or a project, with its image,
 * title, description and actions. Lay out several cards in a grid or list to let people compare and pick. Make
 * the whole card clickable with `href` or `onClick` when it leads to one place; when it needs separate actions,
 * keep the card static and put Buttons or Links in `actions` instead. Keep the `title` short and give the image
 * an `imageAlt` when it says something the text doesn’t.
 */
export function Card({
  title,
  eyebrow,
  eyebrowDateTime,
  description,
  orientation = 'vertical',
  image,
  imageAlt = '',
  badge,
  badgeVariant = 'default',
  actions,
  children,
  showBorder = true,
  href,
  target,
  rel,
  onClick,
  padding = '4x',
  radius = 'xlg',
  headingLevel = 3,
  className,
  style,
  ...rest
}: CardProps) {
  // Code only: a photo that fails to load is hidden, leaving the empty image area (as decided for Keel).
  const [failedSrc, setFailedSrc] = useState<string>()
  const isLink = href !== undefined
  const isButton = !isLink && onClick !== undefined
  const interactive = isLink || isButton

  if (import.meta.env.DEV && interactive && actions)
    console.warn(
      'Card: actions aren’t shown on a clickable card (with href or onClick). Keep the card static to show them.',
    )

  // A <button> may only hold text-level elements, so its parts are spans (laid out as blocks in CSS).
  const Part = isButton ? 'span' : 'div'
  const Title = isButton ? 'span' : (`h${headingLevel}` as const)

  const classes = [
    'keel-card',
    `keel-card--${orientation}`,
    showBorder && 'keel-card--border',
    interactive && 'keel-card--interactive',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const vars = {
    '--keel-card-padding': `var(--keel-spacing-${padding})`,
    '--keel-card-radius': `var(--keel-border-radius-${radius})`,
    ...style,
  } as CSSProperties

  const content = (
    <>
      {image !== undefined && (
        <Part className="keel-card__image">
          {failedSrc !== image && (
            <img className="keel-card__img" src={image} alt={imageAlt} onError={() => setFailedSrc(image)} />
          )}
        </Part>
      )}
      <Part className="keel-card__content">
        {badge !== undefined && <Badge label={badge} variant={badgeVariant} />}
        <Part className="keel-card__text">
          <Title className="keel-card__title">{title}</Title>
          {/* After the title in the HTML so screen readers hear the title first; CSS shows it above. */}
          {eyebrow !== undefined &&
            (eyebrowDateTime !== undefined ? (
              <time className="keel-card__eyebrow" dateTime={eyebrowDateTime}>
                {eyebrow}
              </time>
            ) : (
              <Part className="keel-card__eyebrow">{eyebrow}</Part>
            ))}
          {description !== undefined && <Part className="keel-card__description">{description}</Part>}
        </Part>
        {children != null && children !== false && <Part className="keel-card__custom">{children}</Part>}
        {actions != null && !interactive && <div className="keel-card__actions">{actions}</div>}
      </Part>
    </>
  )

  if (isLink)
    return (
      <a className={classes} style={vars} href={href} target={target} rel={rel} onClick={onClick} {...rest}>
        {content}
      </a>
    )
  if (isButton)
    return (
      <button type="button" className={classes} style={vars} onClick={onClick} {...rest}>
        {content}
      </button>
    )
  return (
    <div className={classes} style={vars} {...rest}>
      {content}
    </div>
  )
}
