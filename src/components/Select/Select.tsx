import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react'
import { Icon } from '../Icon'
import { Label } from '../Label'
import { placeOptions } from './place'
import './Select.css'

/** One option: Figma's private `.Option`, placed in `.OptionPopup`'s `Options` slot. */
export interface SelectOption {
  /** Code only: what the option stands for, sent with a form. `Select` selects the option whose `value` matches its own. */
  value: string
  /** Figma `label` on `.Option`: the option's text. One line; a long one is cut off with an ellipsis. */
  label: string
}

/**
 * `...rest` goes to the `<button role="combobox">`. `onChange` and `defaultValue` are the Select's own, so the
 * button's are left out, and so is `children`: the options come from `options`. `placeholder` isn't designed
 * yet, so an empty Select shows only its chevron.
 */
export interface SelectProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onChange' | 'defaultValue' | 'children' | 'placeholder'> {
  /**
   * Figma `label` on the exposed nested Label: the label text. Always required, so the Select has an accessible
   * name; set `showLabel` to false to leave it off screen.
   */
  label: string
  /**
   * Figma `showLabel`: shows the label (the default). Set it to false to hide it; screen readers still
   * announce it (it becomes the Select's `aria-label`).
   */
  showLabel?: boolean
  /** Figma `required` on the exposed nested Label: shows the required symbol (*) and marks the Select as required. */
  required?: boolean
  /** Figma `description` and `descriptionText`: helper text under the Select. Leave it out for none. */
  description?: string
  /**
   * Figma `error` = `true` and `errorText`: what's wrong and how to fix it. Setting it shows the error look
   * (danger border, background and text) and the message under the Select, above any description.
   */
  error?: string
  /**
   * Figma `disabled` = `true`: the box is shown at `--keel-interactive-disabled` opacity (the label and
   * description are not dimmed, as in Figma) and can't be focused or opened.
   */
  disabled?: boolean
  /** Figma `Options` slot on `.OptionPopup`: the options, top to bottom. */
  options: SelectOption[]
  /**
   * Code only: the `value` of the selected option (Figma's `selected` on `.Option`, and `Populated` with
   * `inputText` on Select, which show its label). Use with `onChange`; use `defaultValue` instead to let the
   * Select manage itself. Leave both out for nothing selected.
   */
  value?: string
  /** Code only: the `value` of the option selected at first. */
  defaultValue?: string
  /** Code only: called with the `value` of the option people choose. */
  onChange?: (value: string) => void
  /** Figma `open`: whether the options show. Use with `onOpenChange`; leave it out to let the Select open and close itself. */
  open?: boolean
  /** Code only: whether the options show at first (React's uncontrolled form of `open`). */
  defaultOpen?: boolean
  /** Code only: called with `true` when the options open and `false` when they close. */
  onOpenChange?: (open: boolean) => void
  /** Code only: the form field name. The selected `value` is sent with the form under this name. */
  name?: string
}

/** Reads a Keel token's value in px, like `4px`. */
function token(el: Element, name: string) {
  return parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0
}

/** Keys that open the options from the closed Select, and the option each one highlights. */
type Start = 'selected' | 'first' | 'last'
const OPEN_KEYS: Record<string, Start> = { Enter: 'selected', ' ': 'selected', ArrowDown: 'selected', ArrowUp: 'selected', Home: 'first', End: 'last' }
// How long typed letters add up to one search ("ca" for “Canada”), as in a native select.
const TYPEAHEAD_MS = 500

/**
 * Use a select to let people choose one option from a list, like a country or a time zone, when there are
 * too many options to show at once. For two to five options, use radio buttons instead, so people can see
 * them all. Always give it a clear label. Use `description` for a hint, and `error` to explain what’s wrong
 * and how to fix it.
 */
export function Select({
  label,
  showLabel = true,
  required = false,
  description,
  error,
  disabled = false,
  options,
  value,
  defaultValue,
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  name,
  id,
  className,
  onKeyDown,
  onBlur,
  onClick,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: SelectProps) {
  const autoId = useId()
  const buttonId = id ?? `${autoId}-select`
  const labelId = `${autoId}-label`
  const listId = `${autoId}-options`
  const errorId = `${autoId}-error`
  const descriptionId = `${autoId}-description`
  const optionId = (index: number) => `${autoId}-option-${index}`
  const buttonRef = useRef<HTMLButtonElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const typeahead = useRef({ text: '', at: 0 })

  const [ownValue, setOwnValue] = useState(defaultValue)
  const selected = value !== undefined ? value : ownValue
  const selectedIndex = options.findIndex((o) => o.value === selected)

  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const open = !disabled && (openProp !== undefined ? openProp : ownOpen)
  // The highlighted option (Figma .Option State = focused): the one Enter would choose. Focus stays on the
  // button, and aria-activedescendant points screen readers at this option.
  // -1 until something is highlighted: then it's the selected option (or the first), so a Select opened from
  // outside (open or defaultOpen) starts on the chosen option.
  const [highlighted, setActive] = useState(-1)
  // The ring shows on the highlighted option only once the keyboard is used, like :focus-visible: opening with
  // the mouse highlights the selected option for screen readers without drawing a ring.
  const [keyboard, setKeyboard] = useState(false)

  const indexFor = (start: Start) =>
    start === 'first' ? 0 : start === 'last' ? options.length - 1 : selectedIndex >= 0 ? selectedIndex : 0
  const active = !open || !options.length ? -1 : highlighted >= 0 && highlighted < options.length ? highlighted : indexFor('selected')

  const setOpen = (next: boolean) => {
    if (next === open) return
    if (!next) setActive(-1)
    if (openProp === undefined) setOwnOpen(next)
    onOpenChange?.(next)
  }
  const show = (start: Start, byKeyboard: boolean) => {
    setActive(indexFor(start))
    setKeyboard(byKeyboard)
    setOpen(true)
  }
  const choose = (index: number) => {
    const option = options[index]
    setOpen(false)
    if (!option || option.value === selected) return
    if (value === undefined) setOwnValue(option.value)
    onChange?.(option.value)
  }

  // The options are a popover in the browser's top layer, so no parent's overflow clips them and they sit above
  // everything, an open Modal included (it's still inside the Select, so the Modal doesn't make it inert). They're
  // placed from code: spacing/1x below the input and as wide as it, above it when there's no room below, and
  // shortened to fit when there's room on neither side, staying spacing/2x from the edges of the screen. Placed
  // again on scroll and resize.
  useLayoutEffect(() => {
    const popup = popupRef.current
    const field = fieldRef.current
    const list = listRef.current
    if (!popup || !field || !list) return
    if (!open) {
      if (popup.matches(':popover-open')) popup.hidePopover()
      return
    }
    if (!popup.matches(':popover-open')) popup.showPopover()
    const place = () => {
      // The field around the input, not the input itself: a mouse click opens the options while the input is
      // still scaling back from its press (scale-3), and its scaled box would make the options 3% too narrow.
      const t = field.getBoundingClientRect()
      popup.style.left = `${t.left}px`
      popup.style.width = `${t.width}px`
      list.style.maxHeight = ''
      const { side, shrink, y } = placeOptions(
        t,
        popup.getBoundingClientRect().height,
        token(popup, '--keel-spacing-1x'),
        token(popup, '--keel-spacing-2x'),
        window.innerHeight,
      )
      if (shrink) list.style.maxHeight = `${Math.max(0, parseFloat(getComputedStyle(list).maxHeight) - shrink)}px`
      popup.style.top = `${y}px`
      // Where it ended up, for styling and tests.
      popup.dataset.side = side
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, options.length])

  // Keeps the highlighted option in view when the list scrolls (more options than fit in 240px).
  useEffect(() => {
    if (!open || active < 0) return
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  // Typing letters moves to the next option that starts with them, opening the options if they're closed.
  const search = (key: string) => {
    const now = Date.now()
    const t = typeahead.current
    t.text = now - t.at > TYPEAHEAD_MS ? key : t.text + key
    t.at = now
    const text = t.text.toLowerCase()
    // The same letter again moves on to the next match, as in a native select.
    const repeat = text.split('').every((c) => c === text[0])
    const from = open ? active : selectedIndex
    const order = options.map((_, i) => (from + (repeat ? 1 : 0) + i + options.length) % options.length)
    const match = order.find((i) => options[i].label.toLowerCase().startsWith(repeat ? text[0] : text))
    return match
  }

  // Keyboard: the WAI-ARIA select-only combobox pattern.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !options.length) return
    const { key } = event
    const printable = key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey

    if (!open) {
      if (key === 'ArrowDown' && event.altKey) {
        event.preventDefault()
        show('selected', true)
      } else if (OPEN_KEYS[key]) {
        event.preventDefault()
        show(OPEN_KEYS[key], true)
      } else if (printable) {
        const match = search(key)
        if (match !== undefined) {
          event.preventDefault()
          setActive(match)
          setKeyboard(true)
          setOpen(true)
        }
      }
      return
    }

    setKeyboard(true)
    const last = options.length - 1
    const moves: Record<string, () => number> = {
      ArrowDown: () => Math.min(active + 1, last),
      ArrowUp: () => Math.max(active - 1, 0),
      Home: () => 0,
      End: () => last,
      PageDown: () => Math.min(active + 10, last),
      PageUp: () => Math.max(active - 10, 0),
    }
    if (key === 'ArrowUp' && event.altKey) {
      event.preventDefault()
      choose(active)
    } else if (moves[key]) {
      event.preventDefault()
      setActive(moves[key]())
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      choose(active)
    } else if (key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    } else if (key === 'Tab') {
      // Tab chooses the highlighted option and moves on, as in a native select.
      choose(active)
    } else if (printable) {
      event.preventDefault()
      const match = search(key)
      if (match !== undefined) setActive(match)
    }
  }

  // Clicking anywhere else moves focus off the button, which closes the options.
  const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
    onBlur?.(event)
    setOpen(false)
  }
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    // A click from the keyboard (Enter or Space) was already handled in handleKeyDown.
    if (event.detail === 0) return
    // Safari doesn't focus a button on click; the keyboard and closing on blur need focus on it.
    event.currentTarget.focus()
    if (open) setOpen(false)
    else show('selected', false)
  }

  const hasError = Boolean(error)
  // Screen readers read the error first, then the description: the same order as on screen.
  const describedBy =
    [ariaDescribedBy, hasError ? errorId : undefined, description ? descriptionId : undefined].filter(Boolean).join(' ') ||
    undefined

  const classes = [
    'keel-select',
    open && 'keel-select--open',
    hasError && 'keel-select--error',
    disabled && 'keel-select--disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {showLabel && (
        <Label
          id={labelId}
          label={label}
          required={required}
          htmlFor={buttonId}
          // A label's click would press the button and open the options; like a native select, it only focuses it.
          onClick={(event) => {
            event.preventDefault()
            if (!disabled) document.getElementById(buttonId)?.focus()
          }}
        />
      )}
      <div ref={fieldRef} className="keel-select__field">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          role="combobox"
          className="keel-select__input"
          disabled={disabled}
          aria-labelledby={showLabel ? labelId : undefined}
          aria-label={showLabel ? undefined : label}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          aria-required={required || undefined}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onClick={handleClick}
          {...rest}
        >
          <span className="keel-select__value">{selectedIndex >= 0 ? options[selectedIndex].label : ''}</span>
          <Icon name="chevron-down" size="medium" className="keel-select__chevron" />
        </button>
        {/* Figma .OptionPopup, a popover (see the layout effect above). Always in the page (not shown while closed),
            so aria-controls always finds the list. A press inside it mustn't move focus off the button, which would
            close it. */}
        <div ref={popupRef} popover="manual" className="keel-select__popup" onMouseDown={(event) => event.preventDefault()}>
          <ul ref={listRef} id={listId} role="listbox" aria-labelledby={showLabel ? labelId : undefined} aria-label={showLabel ? undefined : label} className="keel-select__options">
            {options.map((option, index) => {
              const isSelected = index === selectedIndex
              return (
                <li
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  className={[
                    'keel-select__option',
                    index === active && keyboard && 'keel-select__option--focused',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => choose(index)}
                >
                  <span className="keel-select__option-label">{option.label}</span>
                  {isSelected && <Icon name="check" size="medium" className="keel-select__check" />}
                </li>
              )
            })}
          </ul>
        </div>
        {/* Code only: a native select that mirrors the value, so the Select takes part in a form like a native field:
            it sends `value` under `name`, and with `required` the browser won't submit the form while nothing is
            chosen. It's invisible and out of reach (screen readers get the button instead); when the browser finds it
            invalid, focus goes to the button. */}
        {(name || required) && (
          <select
            className="keel-select__native"
            name={name}
            value={selected ?? ''}
            required={required}
            disabled={disabled}
            tabIndex={-1}
            aria-hidden="true"
            onChange={() => {}}
            onFocus={() => buttonRef.current?.focus()}
            onInvalid={() => buttonRef.current?.focus()}
          >
            <option value="" />
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>
      {hasError && (
        <p id={errorId} className="keel-select__error">
          {error}
        </p>
      )}
      {description && (
        <p id={descriptionId} className="keel-select__description">
          {description}
        </p>
      )}
    </div>
  )
}
