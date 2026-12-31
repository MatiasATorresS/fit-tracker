import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const backgroundLocks = new WeakMap()

function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE)).filter((element) => element.getClientRects().length > 0)
}

function lockBackground(backdrop) {
  for (const child of document.body.children) {
    if (child === backdrop || child.contains(backdrop)) continue
    const locks = backgroundLocks.get(child) || 0
    if (locks === 0) child.inert = true
    backgroundLocks.set(child, locks + 1)
  }
}

function unlockBackground() {
  for (const child of document.body.children) {
    const locks = backgroundLocks.get(child)
    if (!locks) continue
    const next = locks - 1
    backgroundLocks.set(child, next)
    if (next === 0) child.inert = false
  }
}

export default function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  dismissible = true,
  sheet = false,
  size = 'md',
  hideHeader = false
}) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const backdropRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const dismissibleRef = useRef(dismissible)
  onCloseRef.current = onClose
  dismissibleRef.current = dismissible

  useEffect(() => {
    if (!open) return undefined
    const backdrop = backdropRef.current
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    const previousActive = document.activeElement
    document.body.style.overflow = 'hidden'
    lockBackground(backdrop)

    const focusTimer = window.setTimeout(() => {
      if (!dialog || dialog.contains(document.activeElement)) return
      const preferred = dialog.querySelector('[data-autofocus]')
      const focusable = getFocusable(dialog)
      ;(preferred || focusable[0] || dialog).focus()
    }, 30)

    function handleKey(event) {
      if (event.key === 'Escape') {
        if (dismissibleRef.current) {
          event.preventDefault()
          onCloseRef.current?.()
        }
        return
      }
      if (event.key !== 'Tab' || !dialog) return
      const focusable = getFocusable(dialog)
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (!dialog.contains(active) || active === dialog) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
      unlockBackground()
      if (previousActive instanceof HTMLElement && previousActive.isConnected) previousActive.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      ref={backdropRef}
      className={`modal-backdrop ${sheet ? 'modal-backdrop--sheet' : ''}`}
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) {
          event.preventDefault()
          onClose?.()
        }
      }}
    >
      <div
        className={`modal modal--${size} ${sheet ? 'modal--sheet' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        ref={dialogRef}
        tabIndex={-1}
      >
        {!hideHeader && (
          <div className="modal__header">
            <div>
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              {title && (
                <h2 id={titleId} className="modal__title">
                  {title}
                </h2>
              )}
            </div>
            {dismissible && (
              <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
                <X size={20} />
              </button>
            )}
          </div>
        )}
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}
