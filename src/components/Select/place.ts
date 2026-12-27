// Where the options go, kept out of Select.tsx so that file only exports the component (fast refresh).

export type Side = 'bottom' | 'top'
type Box = { top: number; bottom: number }

/**
 * Which side of the input the options open on, and how much of their height to give up when they fit on
 * neither. Below when they fit there (Figma's place), otherwise above when they fit there, otherwise the side
 * with more room, shortened to fit. `h` is the options' height, `gap` the space to the input and `margin` the
 * space they keep from the edges of the screen (`vh` tall).
 */
export function placeOptions(t: Box, h: number, gap: number, margin: number, vh: number) {
  const below = vh - margin - t.bottom - gap
  const above = t.top - gap - margin
  const side: Side = h <= below || below >= above ? 'bottom' : 'top'
  const room = side === 'bottom' ? below : above
  const shrink = Math.max(0, h - room)
  return { side, shrink, y: side === 'bottom' ? t.bottom + gap : t.top - gap - (h - shrink) }
}
