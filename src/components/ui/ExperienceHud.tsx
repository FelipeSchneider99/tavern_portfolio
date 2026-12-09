import { npcDialogues } from '../../data/npcDialogues'
import type { InteractionTarget } from '../../systems/NpcInteraction'
import type { ExperienceState } from '../../types/experience'

type Props = {
  state: ExperienceState
  ready: boolean
  showReticle: boolean
  aimedTarget: InteractionTarget | null
  captureNeedsGesture: boolean
  onStart: () => void
}

export function ExperienceHud({ state, ready, showReticle, aimedTarget, captureNeedsGesture, onStart }: Props) {
  const prompt = aimedTarget?.kind === 'npc' ? 'Interagir com ' + npcDialogues[aimedTarget.id].name
    : aimedTarget?.kind === 'cat' ? 'Cumprimentar ' + aimedTarget.id
      : aimedTarget?.kind === 'paper' ? 'Ler pergaminho'
        : aimedTarget?.kind === 'door' ? 'Fechar porta' : null
  return (
    <div className="overlay">
      {state === 'LANDING' && (
        <>
          <header className="identity">
            <h1>Medieval Tavern <span>Portfolio</span></h1>
          </header>
          <div className="landing-actions">
            <button onClick={onStart} disabled={!ready}>Entrar na taverna</button>
            {!ready && <p role="status">Carregando a cena 3D…</p>}
          </div>
        </>
      )}
      {state === 'APPROACHING' && <p className="sequence" role="status">Aproximando-se da taverna…</p>}
      {state === 'DOOR_OPENING' && <p className="sequence" role="status">Abrindo a porta…</p>}
      {state === 'ENTERING' && <p className="sequence" role="status">Entrando na taverna…</p>}
      {showReticle && <div className="reticle" aria-hidden="true" />}
      {showReticle && captureNeedsGesture && (
        <p className="npc-interaction-prompt" role="status">
          Mova-se com WASD ou clique na cena para capturar o mouse.
        </p>
      )}
      {showReticle && !captureNeedsGesture && prompt && (
        <p className="npc-interaction-prompt" role="status">
          <kbd>[ E ]</kbd> {prompt}
        </p>
      )}
    </div>
  )
}
