import { npcDialogues } from '../../data/npcDialogues'
import type { NpcId } from '../../data/npcDialogues'
import type { ExperienceState } from '../../types/experience'

type Props = {
  state: ExperienceState
  ready: boolean
  showReticle: boolean
  aimedNpc: NpcId | null
  onStart: () => void
}

export function ExperienceHud({ state, ready, showReticle, aimedNpc, onStart }: Props) {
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
      {state === 'DOOR_OPENING' && <p className="sequence" role="status">Abrindo a porta…</p>}
      {state === 'ENTERING' && <p className="sequence" role="status">Entrando na taverna…</p>}
      {showReticle && <div className="reticle" aria-hidden="true" />}
      {showReticle && aimedNpc && (
        <p className="npc-interaction-prompt" role="status">
          <kbd>[ E ]</kbd> Interagir com {npcDialogues[aimedNpc].name}
        </p>
      )}
    </div>
  )
}
