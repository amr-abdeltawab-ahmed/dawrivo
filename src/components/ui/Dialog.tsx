import { useEffect, useId, useRef, type ReactNode } from 'react'

type Props = { open: boolean; title: string; onClose: () => void; children: ReactNode }

/** A full-screen modal on the native dialog, which traps focus, returns it and makes the page inert. */
export default function Dialog({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none flex-col items-center gap-5 overflow-y-auto border-0 bg-stage/93 p-6 text-center text-ink backdrop:bg-transparent open:flex short:gap-2 short:py-3"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // The browser may close it anyway on a second Escape.
      onClose={(event) => open && !event.currentTarget.open && onClose()}
    >
      {/* Auto margins centre the content and still let it scroll. */}
      <h2
        id={titleId}
        className="pop m-0 mt-auto font-display text-[clamp(3rem,12vw,5rem)] font-normal text-gold short:text-[2.6rem]"
      >
        {title}
      </h2>
      <div className="mb-auto flex flex-col items-center gap-5 short:gap-2">{children}</div>
    </dialog>
  )
}
