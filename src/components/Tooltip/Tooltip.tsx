import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type ReactElement,
} from 'react'
import { createPortal } from 'react-dom'
import { placeTooltip, type Align, type Placement } from './place'
import './Tooltip.css'

const noop = () => () => {}

/** Reads a Keel token's value in px or ms (both written as a number with a unit), like `4px` or `300ms`. */
function token(el: Element, name: string) {
  return parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0
}

/**
 * `children` is the trigger (see below) and `content` is the tooltip's text, so the HTML `content`
 * attribute is left out. Other attributes go to the tooltip.
 */
export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'content'> {
  /** Same as Figma `content`: the tooltip's text. Plain text, a few words; it wraps at 240px. */
  content: string
  /**
   * The element the tooltip describes, like a Button or IconButton: one element people can point at and
   * move focus to. It gets `aria-describedby` pointing at the tooltip. Not in Figma, which draws the
   * tooltip alone.
   */
  children: ReactElement<{ 'aria-describedby'?: string }>
  /**
   * Which side of the trigger the tooltip prefers: `top` (the default), `bottom`, `left` or `right`. When
   * it doesn't fit on screen there, it moves to the opposite side, then to whichever other side has more
   * room. Not in Figma, which draws the tooltip alone.
   */
  placement?: Placement
  /**
   * How the tooltip prefers to line up with the trigger along that side: `start` (left or top edges line
   * up), `center` (the default) or `end` (right or bottom edges line up). When that would push it off
   * screen, it tries the other alignments, then slides along until it fits. Not in Figma.
   */
  align?: Align
}

/**
 * Use a tooltip to explain a control in a few words when people point at it or move focus to it, like
 * what an icon button does or why a setting matters. Keep the `content` to a short line of plain text. Don’t put
 * anything people need, like an error or instructions, only in a tooltip: people on touch screens can’t
 * see it, so put it on the page instead.
 */
export function Tooltip({
  content,
  children,
  placement = 'top',
  align = 'center',
  className,
  style,
  ...rest
}: TooltipProps) {
  const id = useId()
  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [shown, setShown] = useState(false)
  // The tooltip renders into document.body (so a parent with overflow: hidden can't clip it), which only
  // exists once mounted in the browser.
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const visible = shown

  // Shows after motion/duration-3, so moving the pointer across the trigger doesn't flash the tooltip.
  const show = useCallback(() => {
    clearTimeout(timer.current)
    const el = triggerRef.current
    timer.current = setTimeout(() => setShown(true), el ? token(el, '--keel-motion-duration-3') : 0)
  }, [])
  // Hides after motion/duration-1 when the pointer leaves, so it can move across the gap onto the tooltip
  // (which then stays open, WCAG 1.4.13). Focus leaving or Escape hides it at once.
  const hideSoon = useCallback(() => {
    clearTimeout(timer.current)
    const el = triggerRef.current
    timer.current = setTimeout(() => setShown(false), el ? token(el, '--keel-motion-duration-1') : 0)
  }, [])
  const hide = useCallback(() => {
    clearTimeout(timer.current)
    setShown(false)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  // Escape hides the tooltip without moving focus (WCAG 1.4.13).
  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [visible, hide])

  // Places the tooltip next to the trigger, spacing/1x away and at least spacing/2x from the edges of the
  // screen (placeTooltip), and places it again on scroll and resize.
  useLayoutEffect(() => {
    if (!visible || !mounted) return
    const tip = tooltipRef.current
    // The trigger wrapper is display: contents, so measure the element inside it.
    const target = triggerRef.current?.firstElementChild
    if (!tip || !target) return
    const place = () => {
      const t = target.getBoundingClientRect()
      // Exact (fractional) sizes, so start, center and end line up to the pixel.
      const { width: w, height: h } = tip.getBoundingClientRect()
      const { placement: side, align: aligned, x, y } = placeTooltip(
        t,
        w,
        h,
        placement,
        align,
        token(tip, '--keel-spacing-1x'),
        token(tip, '--keel-spacing-2x'),
        document.documentElement.clientWidth,
        window.innerHeight,
      )
      // Where it ended up, for styling and tests.
      tip.dataset.placement = side
      tip.dataset.align = aligned
      tip.style.left = `${x}px`
      tip.style.top = `${y}px`
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [visible, mounted, placement, align, content])

  const describedBy = [children.props['aria-describedby'], id].filter(Boolean).join(' ')

  return (
    <>
      <span
        ref={triggerRef}
        className="keel-tooltip__trigger"
        onPointerEnter={show}
        onPointerLeave={hideSoon}
        onFocus={show}
        onBlur={hide}
      >
        {cloneElement(children, { 'aria-describedby': describedBy })}
      </span>
      {mounted &&
        createPortal(
          // Always in the page (hidden while closed), so the trigger's aria-describedby always finds it.
          <div
            ref={tooltipRef}
            id={id}
            role="tooltip"
            hidden={!visible}
            className={['keel-tooltip', className].filter(Boolean).join(' ')}
            style={style}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={hideSoon}
            {...rest}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  )
}
