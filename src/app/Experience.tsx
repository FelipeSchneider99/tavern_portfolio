import { PerspectiveCamera } from '@react-three/drei'
import { Canvas, events, useThree } from '@react-three/fiber'
import type { RootState } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense, useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { CinematicCamera } from '../components/camera/CinematicCamera'
import { FirstPersonController } from '../components/camera/FirstPersonController'
import { NpcAimObserver } from '../components/camera/NpcAimObserver'
import { NpcFocusCamera } from '../components/camera/NpcFocusCamera'
import { Lighting } from '../components/environment/Lighting'
import { PixelatedRenderer } from '../components/environment/PixelatedRenderer'
import { TavernSound } from '../components/environment/TavernSound'
import { ExperienceHud } from '../components/ui/ExperienceHud'
import { InteractionPanel } from '../components/ui/InteractionPanel'
import { NpcDialogue } from '../components/ui/NpcDialogue'
import { PauseMenu } from '../components/ui/PauseMenu'
import { SceneErrorBoundary } from '../components/ui/SceneErrorBoundary'
import type { NpcId } from '../data/npcDialogues'
import { LandingScene } from '../scenes/LandingScene'
import { TavernScene } from '../scenes/TavernScene'
import { initialPosition, initialRotation } from '../systems/EntrySequence'
import { experienceReducer } from '../systems/ExperienceManager'
import { releasePointerLock } from '../systems/InteractionSystem'
import { findNpcInAim, prepareNpcAim } from '../systems/NpcInteraction'
import type { NpcTarget } from '../systems/NpcInteraction'
import { readAudioVolumes, saveAudioVolumes, TavernAudio } from '../systems/TavernAudio'
import type { AudioVolumes } from '../systems/TavernAudio'

function SceneReady({ onReady }: { onReady: () => void }) {
  const scene = useThree((root) => root.scene)
  useEffect(() => {
    prepareNpcAim(scene)
    onReady()
  }, [onReady, scene])
  return null
}

const cameraAimEvents: typeof events = (store) => ({
  ...events(store),
  compute: (_event, state) => {
    state.pointer.set(0, 0)
    state.raycaster.setFromCamera(state.pointer, state.camera)
  },
})

export function Experience() {
  const [state, dispatch] = useReducer(experienceReducer, 'LANDING')
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [npc, setNpc] = useState<NpcTarget | null>(null)
  const [focusedNpc, setFocusedNpc] = useState<NpcTarget | null>(null)
  const [aimedNpc, setAimedNpc] = useState<NpcId | null>(null)
  const [volumes, setVolumes] = useState(readAudioVolumes)
  const viewport = useRef<HTMLDivElement>(null)
  const getSceneState = useRef<RootState['get']>(null)
  const wantsCapture = useRef(false)
  const hadCapture = useRef(false)
  const music = useRef<TavernAudio>(null)
  const onReady = useCallback(() => setReady(true), [])
  const playing = state !== 'LANDING' && !paused
  const exploring = playing && state === 'EXPLORING'
  const inside = state === 'EXPLORING' || state === 'INTERACTING'

  useEffect(() => {
    music.current?.setInside(inside)
  }, [inside])

  useEffect(() => {
    music.current?.setRyuPlaying(npc?.id !== 'ryu')
  }, [npc])

  useEffect(() => () => {
    music.current?.dispose()
    music.current = null
  }, [])

  useLayoutEffect(() => {
    if (exploring) viewport.current?.focus({ preventScroll: true })
  }, [exploring])

  const closeInteraction = useCallback(() => {
    setNpc(null)
    setFocusedNpc(null)
    dispatch('CLOSE_INTERACTION')
  }, [])

  const requestCapture = useCallback(async () => {
    wantsCapture.current = true
    const canvas = viewport.current?.querySelector('canvas')
    if (!canvas?.requestPointerLock) return
    try {
      await canvas.requestPointerLock()
    } catch { /* Mouse movement within the canvas still drives the camera. */ }
  }, [])

  const closeDialogue = useCallback((capture = true) => {
    closeInteraction()
    if (capture) void requestCapture()
  }, [closeInteraction, requestCapture])

  const releaseCapture = useCallback(() => {
    wantsCapture.current = false
    hadCapture.current = false
    releasePointerLock(viewport.current?.querySelector('canvas') ?? null)
  }, [])

  const openMenu = useCallback(() => {
    releaseCapture()
    setPaused(true)
    closeInteraction()
  }, [closeInteraction, releaseCapture])

  useEffect(() => {
    const viewportElement = viewport.current
    function onLockChange() {
      const canvas = viewportElement?.querySelector('canvas') ?? null
      if (canvas && document.pointerLockElement === canvas) {
        hadCapture.current = wantsCapture.current
        if (!hadCapture.current) releasePointerLock(canvas)
        return
      }
      const lostCapture = hadCapture.current
      hadCapture.current = false
      // A browser can consume Esc itself and send only pointerlockchange.
      if (lostCapture && wantsCapture.current) openMenu()
    }
    document.addEventListener('pointerlockchange', onLockChange)
    return () => {
      document.removeEventListener('pointerlockchange', onLockChange)
      releasePointerLock(viewportElement?.querySelector('canvas') ?? null)
    }
  }, [openMenu])

  useEffect(() => {
    if (!playing) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape') {
        if (npc && focusedNpc === npc) return
        event.preventDefault()
        if (npc) closeDialogue(false)
        else openMenu()
      } else if (event.code === 'KeyE' && !npc) {
        if (state === 'INTERACTING') {
          closeInteraction()
        } else if (state === 'EXPLORING') {
          const view = getSceneState.current?.()
          const target = view ? findNpcInAim(view.scene, view.camera) : null
          if (target) releaseCapture()
          setNpc(target)
          dispatch('OPEN_INTERACTION')
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeDialogue, closeInteraction, focusedNpc, npc, openMenu, playing, releaseCapture, state])

  function start() {
    resumeMusic()
    dispatch('START')
    void requestCapture()
  }

  function resume() {
    resumeMusic()
    closeInteraction()
    setPaused(false)
    void requestCapture()
  }

  function resumeMusic() {
    if (!window.AudioContext) return
    music.current ??= new TavernAudio(volumes)
    music.current.setInside(inside)
    music.current.resume()
  }

  function updateVolumes(updated: AudioVolumes) {
    setVolumes(updated)
    saveAudioVolumes(updated)
    music.current?.setVolumes(updated)
  }

  function interactWithScene() {
    if (exploring) dispatch('OPEN_INTERACTION')
  }

  return (
    <main className="experience" data-state={state} data-playing={playing}>
      <div className="viewport" ref={viewport} tabIndex={-1} onPointerDown={() => {
        if (exploring && !document.pointerLockElement) void requestCapture()
      }}>
        <SceneErrorBoundary>
          <Canvas
            aria-label="Ambiente 3D da taverna"
            gl={{ antialias: false }}
            shadows="percentage"
            dpr={[1, 1.5]}
            events={cameraAimEvents}
            onCreated={({ get }) => { getSceneState.current = get }}
            fallback={<p className="scene-unavailable">A cena requer um navegador com WebGL 2.</p>}
          >
            <PerspectiveCamera makeDefault position={initialPosition} rotation={initialRotation} fov={58} near={0.08} far={45} />
            <CinematicCamera state={state} dispatch={dispatch} />
            <NpcFocusCamera target={npc} onFocused={setFocusedNpc} />
            <Lighting />
            <PixelatedRenderer sceneReady={ready} doorMoving={state === 'DOOR_OPENING'} />
            <Suspense fallback={null}>
              <Physics gravity={[0, -9.81, 0]} updatePriority={-1}>
                <LandingScene state={state} dispatch={dispatch} />
                <TavernScene onInteract={interactWithScene} />
                <FirstPersonController active={exploring} />
                <TavernSound audio={music} />
                {exploring && <NpcAimObserver onAim={setAimedNpc} />}
                <SceneReady onReady={onReady} />
              </Physics>
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      </div>
      <ExperienceHud state={state} ready={ready} showReticle={exploring} aimedNpc={aimedNpc} onStart={start} />
      {paused ? (
        <PauseMenu
          showBoard={state === 'INTERACTING'}
          canOpenBoard={state === 'EXPLORING'}
          onResume={resume}
          onOpenBoard={() => dispatch('OPEN_INTERACTION')}
          onCloseBoard={() => dispatch('CLOSE_INTERACTION')}
          volumes={volumes}
          onVolumesChange={updateVolumes}
        />
      ) : state === 'INTERACTING' && (
        npc
          ? focusedNpc === npc && <NpcDialogue key={npc.id} npc={npc.id} onClose={closeDialogue} />
          : <InteractionPanel />
      )}
    </main>
  )
}
