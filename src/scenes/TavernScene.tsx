import { HearthEffects } from '../components/environment/HearthEffects'
import { InteriorShadows } from '../components/environment/InteriorShadows'
import { TavernInterior } from '../components/environment/TavernInterior'
import { tavernEntranceX, tavernFrontDepth } from '../data/tavernModel'

export function TavernScene({ onInteract }: { onInteract: () => void }) {
  return (
    <>
      <TavernInterior onInteract={onInteract} />
      <InteriorShadows />
      <HearthEffects position={[tavernEntranceX + 10.351, 0.321, -tavernFrontDepth - 5.586]} />
      <pointLight position={[-4.2, 3.1, -8.3]} color="#ffbf81" intensity={22} distance={10} />
      <pointLight position={[4.6, 3.3, -6.2]} color="#ffe1bc" intensity={17} distance={10} />
    </>
  )
}
