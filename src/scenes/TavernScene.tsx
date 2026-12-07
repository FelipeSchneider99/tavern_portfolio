import { HearthEffects } from '../components/environment/HearthEffects'
import { InteriorShadows } from '../components/environment/InteriorShadows'
import { TavernInterior } from '../components/environment/TavernInterior'
import { tavernEntranceX, tavernFrontDepth } from '../data/tavernModel'
import type { ExperienceEvent, ExperienceState } from '../types/experience'

export function TavernScene({ onInteract, state, dispatch }: {
  onInteract: () => void
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
}) {
  return (
    <>
      <TavernInterior onInteract={onInteract} state={state} dispatch={dispatch} />
      <InteriorShadows />
      <HearthEffects position={[tavernEntranceX + 10.351, 0.321, -tavernFrontDepth - 5.586]} />
      <pointLight position={[-10.8, 2.5, 4.55]} color="#c9d6ff" intensity={7} distance={6} />
      <pointLight position={[7.1, 2.75, -10.2]} color="#c9d6ff" intensity={6} distance={5.8} />
      <pointLight position={[-8.9, 2.55, -8.3]} color="#ffbf81" intensity={14} distance={8} />
    </>
  )
}
