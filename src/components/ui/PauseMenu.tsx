import { useLayoutEffect, useRef, useState } from 'react'
import { bountyBoard } from '../../data/interactions'
import { frameRateOptions } from '../../data/videoSettings'
import type { FrameRateOption } from '../../data/videoSettings'
import type { AudioVolumes } from '../../systems/TavernAudio'

const audioControls = [
  { id: 'master', label: 'Volume geral' },
  { id: 'music', label: 'Volume da música' },
] as const

type Props = {
  showBoard: boolean
  canOpenBoard: boolean
  onResume: () => void
  onOpenBoard: () => void
  onCloseBoard: () => void
  volumes: AudioVolumes
  onVolumesChange: (volumes: AudioVolumes) => void
  frameRate: FrameRateOption
  onFrameRateChange: (option: FrameRateOption) => void
}

export function PauseMenu({
  showBoard, canOpenBoard, onResume, onOpenBoard, onCloseBoard, volumes, onVolumesChange, frameRate, onFrameRateChange,
}: Props) {
  const [section, setSection] = useState<'main' | 'controls' | 'audio' | 'video'>('main')
  const dialog = useRef<HTMLDialogElement>(null)
  const primaryAction = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useLayoutEffect(() => {
    primaryAction.current?.focus()
  }, [showBoard, section])

  function goBack() {
    if (showBoard) onCloseBoard()
    else if (section !== 'main') setSection('main')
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
      ) : section === 'controls' ? (
        <>
          <h2 id="pause-title">Controles</h2>
          <dl className="control-list">
            <div><dt><kbd>W A S D</kbd></dt><dd>Caminhar</dd></div>
            <div><dt><kbd>Shift esquerdo</kbd></dt><dd>Segurar enquanto se move para correr a 2×</dd></div>
            <div><dt>Mouse <span aria-hidden="true">/</span> <kbd>← →</kbd></dt><dd>Olhar ao redor</dd></div>
            <div><dt><kbd>E</kbd></dt><dd>Conversar com o NPC na mira ou abrir o quadro</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>Pausar e mostrar o cursor</dd></div>
          </dl>
          <button ref={primaryAction} onClick={() => setSection('main')}>Voltar ao menu</button>
        </>
      ) : section === 'audio' ? (
        <>
          <h2 id="pause-title">Áudio</h2>
          <div className="audio-settings">
            {audioControls.map(({ id, label }) => (
              <label key={id}>
                <span>{label}</span>
                <span aria-hidden="true">{volumes[id]}%</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volumes[id]}
                  aria-valuetext={`${volumes[id]}%`}
                  onChange={(event) => onVolumesChange({ ...volumes, [id]: event.currentTarget.valueAsNumber })}
                />
              </label>
            ))}
          </div>
          <button ref={primaryAction} onClick={() => setSection('main')}>Voltar ao menu</button>
        </>
      ) : section === 'video' ? (
        <>
          <h2 id="pause-title">Vídeo</h2>
          <div className="video-settings">
            <label htmlFor="frame-rate">Limite de FPS em movimento</label>
            <select
              id="frame-rate"
              value={frameRate.active}
              aria-describedby="idle-frame-rate"
              onChange={(event) => {
                const selectedRate = Number(event.currentTarget.value)
                const option = frameRateOptions.find(({ active }) => active === selectedRate)
                if (option) onFrameRateChange(option)
              }}
            >
              {frameRateOptions.map(({ active }) => <option key={active} value={active}>{active} FPS</option>)}
            </select>
            <small id="idle-frame-rate" aria-live="polite">{frameRate.idle} FPS parado ou em diálogo</small>
          </div>
          <button ref={primaryAction} onClick={() => setSection('main')}>Voltar ao menu</button>
        </>
      ) : (
        <>
          <h2 id="pause-title">Jogo pausado</h2>
          <div className="pause-actions">
            <button ref={primaryAction} onClick={onResume}>Continuar</button>
            <button onClick={() => setSection('controls')}>Controles</button>
            {canOpenBoard && <button onClick={onOpenBoard}>Abrir quadro</button>}
            <button onClick={() => setSection('audio')}>Áudio</button>
            <button onClick={() => setSection('video')}>Vídeo</button>
          </div>
        </>
      )}
    </dialog>
  )
}
