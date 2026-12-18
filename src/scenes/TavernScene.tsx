import { HearthEffects } from '../components/environment/HearthEffects'
import { InteriorShadows } from '../components/environment/InteriorShadows'
import { TavernInterior } from '../components/environment/TavernInterior'
import type { RyuInteraction } from '../components/environment/RyuPerformance'
import { tavernEntranceX, tavernFrontDepth } from '../data/tavernModel'
import type { ExperienceEvent, ExperienceState } from '../types/experience'

export function TavernScene({ onInteract, state, dispatch, doorClosing, onDoorClosed, ryuInteraction }: {
  onInteract: () => void
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
  doorClosing: boolean
  onDoorClosed: () => void
  ryuInteraction: RyuInteraction
}) {
  return (
    <>
      <TavernInterior onInteract={onInteract} state={state} dispatch={dispatch} doorClosing={doorClosing} onDoorClosed={onDoorClosed} ryuInteraction={ryuInteraction} />
      <InteriorShadows />
      <HearthEffects position={[tavernEntranceX + 10.86, 0.22, -tavernFrontDepth - 5.99]} />
    </>
  )
}
