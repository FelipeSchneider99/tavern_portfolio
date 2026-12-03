import { useLayoutEffect, useRef, useState } from 'react'
import { bountyBoard } from '../../data/interactions'

type Props = {
  showBoard: boolean
  canOpenBoard: boolean
  onResume: () => void
  onOpenBoard: () => void
  onCloseBoard: () => void
  musicMuted: boolean
  onToggleMusic: () => void
}

export function PauseMenu({
  showBoard, canOpenBoard, onResume, onOpenBoard, onCloseBoard, musicMuted, onToggleMusic,
}: Props) {
  const [showControls, setShowControls] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const primaryAction = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useLayoutEffect(() => {
    primaryAction.current?.focus()
  }, [showBoard, showControls])

  function goBack() {
    if (showBoard) onCloseBoard()
    else if (showControls) setShowControls(false)
    else onResume()
  }

  return (
    <dialog
      ref={dialog}
      className="interaction-panel pause-menu"
      aria-labelledby="pause-title"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        if (!event.repeat) goBack()
      }}
      onCancel={(event) => {
        event.preventDefault()
        goBack()
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onResume()
      }}
    >
      {showBoard ? (
        <>
          <h2 id="pause-title">{bountyBoard.title}</h2>
          <p>{bountyBoard.description}</p>
          <button ref={primaryAction} onClick={onCloseBoard}>Voltar ao menu</button>
        </>
      ) : showControls ? (
        <>
          <h2 id="pause-title">Controles</h2>
          <dl className="control-list">
            <div><dt><kbd>W A S D</kbd></dt><dd>Caminhar</dd></div>
            <div><dt><kbd>Shift esquerdo</kbd></dt><dd>Segurar enquanto se move para correr a 2×</dd></div>
            <div><dt>Mouse <span aria-hidden="true">/</span> <kbd>← →</kbd></dt><dd>Olhar ao redor</dd></div>
            <div><dt><kbd>E</kbd></dt><dd>Conversar com o NPC na mira ou abrir o quadro</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>Pausar e mostrar o cursor</dd></div>
          </dl>
          <button ref={primaryAction} onClick={() => setShowControls(false)}>Voltar ao menu</button>
        </>
      ) : (
        <>
          <h2 id="pause-title">Jogo pausado</h2>
          <div className="pause-actions">
            <button ref={primaryAction} onClick={onResume}>Continuar</button>
            <button onClick={() => setShowControls(true)}>Controles</button>
            {canOpenBoard && <button onClick={onOpenBoard}>Abrir quadro</button>}
            <button onClick={onToggleMusic}>{musicMuted ? 'Ativar música' : 'Silenciar música'}</button>
          </div>
        </>
      )}
    </dialog>
  )
}
