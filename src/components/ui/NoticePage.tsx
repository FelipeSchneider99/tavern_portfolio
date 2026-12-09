import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties } from 'react'

export type OpenNotice = { id: string; x: number; y: number }

export function NoticePage({ notice, onClose }: {
  notice: OpenNotice
  onClose: (capture?: boolean) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="notice-dialog"
      aria-label="Pergaminho"
      onCancel={(event) => { event.preventDefault(); onClose(false) }}
    >
      <article className="notice-page" data-notice={notice.id} style={{
        '--paper-x': `${notice.x * 50}vw`,
        '--paper-y': `${-notice.y * 50}dvh`,
      } as CSSProperties}>
        <button className="notice-close" type="button" aria-label="Fechar pergaminho" onClick={() => onClose()}>×</button>
      </article>
    </dialog>
  )
}
