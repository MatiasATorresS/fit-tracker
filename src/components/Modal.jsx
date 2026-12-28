import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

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

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    const previousActive = document.activeElement
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      if (dialogRef.current) {
        const focusable = dialogRef.current.querySelector('[data-autofocus], button, [href], input, select, textarea')
        if (focusable) focusable.focus()
        else dialogRef.current.focus()
      }
    }, 30)

    function handleKey(event) {
      if (event.key === 'Escape' && dismissible) onClose?.()
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
      if (previousActive instanceof HTMLElement) previousActive.focus?.()
    }
  }, [open, dismissible, onClose])

  if (!open) return null

  return createPortal(
    <div
      className={`modal-backdrop ${sheet ? 'modal-backdrop--sheet' : ''}`}
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose?.()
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
