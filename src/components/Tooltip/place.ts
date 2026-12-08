// Where a tooltip goes, kept out of Tooltip.tsx so that file only exports the component (fast refresh).

export type Placement = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'
type Box = { top: number; bottom: number; left: number; right: number; width: number; height: number }

const OPPOSITE: Record<Placement, Placement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

/**
 * Where the tooltip goes: the preferred side and alignment when the tooltip fits on screen there, otherwise
 * the best one that does. `gap` is the space to the trigger and `margin` the space it keeps from the edges
 * of the screen (`vw` × `vh`).
 */
export function placeTooltip(
  t: Box,
  w: number,
  h: number,
  placement: Placement,
  align: Align,
  gap: number,
  margin: number,
  vw: number,
  vh: number,
) {
  // Room on each side of the trigger, once the gap and the screen margin are taken off.
  const room: Record<Placement, number> = {
    top: t.top - gap - margin,
    bottom: vh - margin - t.bottom - gap,
    left: t.left - gap - margin,
    right: vw - margin - t.right - gap,
  }
  const need = (side: Placement) => (side === 'top' || side === 'bottom' ? h : w)
  // The preferred side, its opposite, then the other two, the roomier first.
  const others = (placement === 'top' || placement === 'bottom' ? (['left', 'right'] as const) : (['top', 'bottom'] as const))
    .slice()
    .sort((a, b) => room[b] - room[a])
  const order: Placement[] = [placement, OPPOSITE[placement], ...others]
  // Where nothing fits, the side with the most room for its size.
  const side =
    order.find((s) => room[s] >= need(s)) ?? order.reduce((best, s) => (room[s] / need(s) > room[best] / need(best) ? s : best))

  const vertical = side === 'top' || side === 'bottom'
  // Along the side: the trigger's start and size, the tooltip's size, and the screen's size.
  const [start, size, own, screen] = vertical ? [t.left, t.width, w, vw] : [t.top, t.height, h, vh]
  const at = (a: Align) => (a === 'start' ? start : a === 'end' ? start + size - own : start + (size - own) / 2)
  const fitsAlong = (pos: number) => pos >= margin && pos + own <= screen - margin
  const aligns: Align[] = [align, ...(['center', 'start', 'end'] as const).filter((a) => a !== align)]
  const fitted = aligns.find((a) => fitsAlong(at(a)))
  const clamp = (pos: number, length: number, max: number) => Math.min(Math.max(pos, margin), Math.max(margin, max - margin - length))
  // No alignment fits: keep the preferred one and slide it onto the screen.
  const across = fitted ? at(fitted) : clamp(at(align), own, screen)

  let main =
    side === 'top' ? t.top - gap - h : side === 'bottom' ? t.bottom + gap : side === 'left' ? t.left - gap - w : t.right + gap
  // When no side has room, stay on screen even if that means covering part of the trigger.
  main = vertical ? clamp(main, h, vh) : clamp(main, w, vw)

  return {
    placement: side,
    align: fitted ?? align,
    x: vertical ? across : main,
    y: vertical ? main : across,
  }
}
