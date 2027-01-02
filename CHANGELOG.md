# Changelog

All notable changes to `@taruno2r/keel`. Versions follow [semantic versioning](https://semver.org); until 1.0.0, a
minor version (0.x.0) can include breaking changes.

## 0.5.0 (2027-01-02)

- **New typography from Figma.** Heading H1 to H4 are now set in Playfair Display Medium (H4 on a 40px line).
  Heading H5 and H6 stay Inter Bold. Body Large and Medium are Light, their Bold styles Semi Bold, and every Body
  style except XSmall has a taller line: Large 28px, Medium 24px, Small 20px. Components follow, so a one-line
  Alert or Toast is now 56px tall and a TextField or Select input 50px.
- **Load Playfair Display too.** The package still doesn't include fonts. Load both, for example:
  `https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Playfair+Display:wght@400..900&display=swap`.
- **Components use the text style tokens.** Each component's text is set with its Figma text style's `font`
  token (`font: var(--keel-typography-body-medium)`) instead of four separate tokens, so later text style changes
  in Figma reach every component.
- **Breaking: font family and weight tokens are renamed**, following Figma, where they moved into the Typography
  folder:
  - `--keel-font-family-body` is now `--keel-typography-font-family-sans`.
  - `--keel-font-family-heading` is now `--keel-typography-font-family-serif` (Playfair Display). Heading H5 and
    H6 use the sans family, so if you set one of those by hand, use `font: var(--keel-typography-heading-h5)`.
  - `--keel-font-weight-inter-<weight>` is now `--keel-typography-font-weight-<weight>` (for example
    `--keel-typography-font-weight-regular`).

## 0.4.1 (2026-12-31)

- **Header current page is underlined.** The link for the page people are on is underlined, as on hover, and no
  longer bold, so the links don't shift when the current page changes (Figma `.HeaderLink` currentPage).

## 0.4.0 (2026-12-31)

- **Card spacing and text styles from Figma.** More room between the image and the content (spacing/6x), inside
  the content (spacing/5x) and between the eyebrow, title and description (spacing/2x). The title is Heading H5
  and the description Body Large, as Figma now draws them.
- **Header links position.** `linksPosition="end"` puts the navigation links at the end, before any actions,
  with the logo at the start (Figma `linksPosition`). They stay in the navigation landmark, with `aria-current`.
  Defaults to `start`, so existing headers don't change.
- **Breaking: Header and Footer content width defaults to 1152px.** `maxContentWidth` now defaults to `1152`, so
  the content lines up with Keel's page column without extra props (#104). Before, the content spanned the full
  width unless you passed a value. Pass `maxContentWidth={null}` to keep the full width, or another number for a
  different column.

## 0.3.0 (2026-12-30)

- **Card eyebrow.** `eyebrow` shows one short line above the title, like a date, a type or a reading time (Figma
  `eyebrow` and `showEyebrow`), in Body XSmall. With `eyebrowDateTime` it renders as `<time datetime="…">`.
- **Card image corners.** The image now has the card's radius on all four corners, so it follows `radius` and
  sits flush with the card's edge at `padding="0"`. With the default padding, its corners were square before.
- **Header and Footer content width.** `maxContentWidth` caps the content's width in pixels and centres it, while
  the separator still runs edge to edge, so the content can line up with the page's column. Without it, nothing
  changes.

## 0.2.0 (2026-12-28)

- **Text styles from Figma.** Every Figma text style is now synced and generated: a `font` value
  (`font: var(--keel-typography-heading-h1)`) and a class that applies the whole style
  (`.keel-typography-heading-h1`), for all 14 styles (Heading H1 to H6 and Body).
- **Headings are styled.** `h1` to `h6` use Heading H1 to H6. For a heading that looks smaller than its level, add
  the class of the style it should look like (`<h2 class="keel-typography-heading-h4">`).
- **Breaking:** `--keel-font-family-title` is now `--keel-font-family-heading`, matching Figma's Heading styles.
- **Breaking:** `h1` to `h6` have no margins now (they had the browser's default margins). Space headings with your
  layout, using Keel's spacing tokens.

## 0.1.0 (2026-12-28)

First release on npm.

- 27 components, from Alert to Tooltip, including Header, Footer, Card, Modal and Select. See
  [Storybook](https://taruno2r.github.io/keel/) for the full list.
- Design tokens as `--keel-*` CSS variables, with the `default` and `indigo` themes.
- One stylesheet, `@taruno2r/keel/style.css`, with the tokens, base text style and every component's styles.
- TypeScript types for every component and its props.
