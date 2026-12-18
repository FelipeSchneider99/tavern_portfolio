import { PerspectiveCamera } from '@react-three/drei'
import { Canvas, events, useThree } from '@react-three/fiber'
import type { RootState } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense, useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Vector3 } from 'three'
import type { Vector3Tuple } from 'three'
import { CinematicCamera } from '../components/camera/CinematicCamera'
import { FirstPersonController } from '../components/camera/FirstPersonController'
import { NpcAimObserver } from '../components/camera/NpcAimObserver'
import { NpcFocusCamera } from '../components/camera/NpcFocusCamera'
import { FrameBudget } from '../components/environment/FrameBudget'
import { Lighting } from '../components/environment/Lighting'
import { PixelatedRenderer } from '../components/environment/PixelatedRenderer'
import { TavernSound } from '../components/environment/TavernSound'
import { ExperienceHud } from '../components/ui/ExperienceHud'
import { CatThought } from '../components/ui/CatThought'
import { InteractionPanel } from '../components/ui/InteractionPanel'
import { NpcDialogue } from '../components/ui/NpcDialogue'
import { NoticePage } from '../components/ui/NoticePage'
import type { OpenNotice } from '../components/ui/NoticePage'
import { PauseMenu } from '../components/ui/PauseMenu'
import { SceneErrorBoundary } from '../components/ui/SceneErrorBoundary'
import { readFrameRate, saveFrameRate } from '../data/videoSettings'
import type { FrameRateOption } from '../data/videoSettings'
import { tavernCats } from '../data/tavernModel'
import type { CatThoughtText } from '../data/tavernModel'
import { recordFelipeBoardVisit } from '../systems/DialogueProgress'
import type { DoorClosure } from '../systems/DoorController'
import { LandingScene } from '../scenes/LandingScene'
import { TavernScene } from '../scenes/TavernScene'
import { tavernFieldOfView } from '../systems/EntrySequence'
import { experienceReducer } from '../systems/ExperienceManager'
import { movementKeys, releasePointerLock } from '../systems/InteractionSystem'
import { findInteractionInAim, prepareInteractionAim } from '../systems/NpcInteraction'
import type { InteractionTarget, NpcTarget } from '../systems/NpcInteraction'
import { readAudioVolumes, saveAudioVolumes, TavernAudio } from '../systems/TavernAudio'
import type { AudioVolumes } from '../systems/TavernAudio'

function SceneReady({ onReady }: { onReady: () => void }) {
  const scene = useThree((root) => root.scene)
  useEffect(() => {
    prepareInteractionAim(scene)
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
  const [doorClosure, setDoorClosure] = useState<DoorClosure>('open')
  const [paused, setPaused] = useState(false)
  const [npc, setNpc] = useState<NpcTarget | null>(null)
  const [focusedNpc, setFocusedNpc] = useState<NpcTarget | null>(null)
  const [ryuReady, setRyuReady] = useState(false)
  const [ryuSpeaking, setRyuSpeaking] = useState(false)
  const [aimedTarget, setAimedTarget] = useState<InteractionTarget | null>(null)
  const [catThought, setCatThought] = useState<{ position: Vector3Tuple; thought: CatThoughtText } | null>(null)
  const [notice, setNotice] = useState<OpenNotice | null>(null)
  const [captureNeedsGesture, setCaptureNeedsGesture] = useState(false)
  const [volumes, setVolumes] = useState(readAudioVolumes)
  const [frameRate, setFrameRate] = useState(readFrameRate)
  const viewport = useRef<HTMLDivElement>(null)
  const getSceneState = useRef<RootState['get']>(null)
  const wantsCapture = useRef(false)
  const hadCapture = useRef(false)
  const recaptureOnEscapeUp = useRef(false)
  const music = useRef<TavernAudio>(null)
  const onReady = useCallback(() => setReady(true), [])
  const onDoorClosed = useCallback(() => setDoorClosure('closed'), [])
  const onRyuPlaying = useCallback((performing: boolean) => music.current?.setRyuPlaying(performing), [])
  const playing = state !== 'LANDING' && !paused
  const exploring = playing && state === 'EXPLORING'
  const inside = state === 'EXPLORING' || state === 'INTERACTING'
  const dialogueVisible = npc !== null && focusedNpc === npc && (npc.id !== 'ryu' || ryuReady)
  const reading = state === 'INTERACTING' && (!npc || dialogueVisible)
  const sceneFps = !playing ? 0 : reading ? frameRate.idle : frameRate.active

  useEffect(() => {
    music.current?.setInside(inside)
  }, [inside])

  useEffect(() => {
    if (!catThought) return
    const timeout = window.setTimeout(() => setCatThought(null), 2300)
    return () => window.clearTimeout(timeout)
  }, [catThought])

  useEffect(() => {
    function syncAudioVisibility() {
      music.current?.setPageVisible(!document.hidden)
    }
    document.addEventListener('visibilitychange', syncAudioVisibility)
    return () => document.removeEventListener('visibilitychange', syncAudioVisibility)
  }, [])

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
    setRyuReady(false)
    setRyuSpeaking(false)
    setNotice(null)
    dispatch('CLOSE_INTERACTION')
  }, [])

  const reportCaptureError = useCallback(() => {
    if (wantsCapture.current && !document.pointerLockElement) setCaptureNeedsGesture(true)
  }, [])

  const requestCapture = useCallback(async () => {
    wantsCapture.current = true
    const canvas = viewport.current?.querySelector('canvas')
    if (!canvas?.requestPointerLock || document.pointerLockElement === canvas) return
    try {
      await canvas.requestPointerLock()
    } catch {
      reportCaptureError()
    }
  }, [reportCaptureError])

  const closeDialogue = useCallback((capture = true) => {
    // Escape can still unlock the pointer while its key press is being processed.
    recaptureOnEscapeUp.current = !capture
    closeInteraction()
    if (capture) void requestCapture()
  }, [closeInteraction, requestCapture])

  const releaseCapture = useCallback(() => {
    setCaptureNeedsGesture(false)
    recaptureOnEscapeUp.current = false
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
        if (hadCapture.current) setCaptureNeedsGesture(false)
        else releasePointerLock(canvas)
        return
      }
      const lostCapture = hadCapture.current
      hadCapture.current = false
      // A browser can consume Esc itself and send only pointerlockchange.
      if (lostCapture && wantsCapture.current) openMenu()
    }
    function onKeyUp(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !recaptureOnEscapeUp.current) return
      recaptureOnEscapeUp.current = false
      void requestCapture()
    }
    document.addEventListener('pointerlockchange', onLockChange)
    document.addEventListener('pointerlockerror', reportCaptureError)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      document.removeEventListener('pointerlockchange', onLockChange)
      document.removeEventListener('pointerlockerror', reportCaptureError)
      window.removeEventListener('keyup', onKeyUp)
      releasePointerLock(viewportElement?.querySelector('canvas') ?? null)
    }
  }, [openMenu, reportCaptureError, requestCapture])

  useEffect(() => {
    if (!playing) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape') {
        if (dialogueVisible) return
        event.preventDefault()
        if (npc || notice) closeDialogue(false)
        else openMenu()
      } else if (event.code === 'KeyE' && !npc) {
        if (state === 'INTERACTING') {
          if (notice) closeDialogue()
          else closeInteraction()
        } else if (state === 'EXPLORING') {
          const view = getSceneState.current?.()
          if (!view) return
          const target = findInteractionInAim(view.scene, view.camera, doorClosure === 'open')
          if (!target) return
          if (target.kind === 'door') {
            setDoorClosure('closing')
            setAimedTarget(null)
            return
          }
          if (target.kind === 'cat') {
            const cat = tavernCats.get(target.id)
            if (cat) {
              setCatThought({ position: target.focus, thought: cat.thought })
              music.current?.playCat(cat.voice)
            }
            return
          }
          releaseCapture()
          if (target.kind === 'npc') {
            event.preventDefault()
            setNpc(target)
          } else {
            const origin = new Vector3(...target.focus).project(view.camera)
            setNotice({ id: target.id, x: origin.x, y: origin.y })
            recordFelipeBoardVisit()
            music.current?.playPaper()
          }
          dispatch('OPEN_INTERACTION')
        }
      } else if (exploring && event.isTrusted && movementKeys.has(event.code) && !document.pointerLockElement) {
        // A new user gesture can restore capture if the browser denied the first request.
        void requestCapture()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeDialogue, closeInteraction, dialogueVisible, doorClosure, exploring, notice, npc, openMenu, playing, releaseCapture, requestCapture, state])

  function start() {
    resumeMusic()
    dispatch('START')
    void requestCapture()
  }

  function resume(source: 'button' | 'escape') {
    resumeMusic()
    closeInteraction()
    setPaused(false)
    // The browser can still use this Escape press to release pointer lock.
    if (source === 'escape') recaptureOnEscapeUp.current = true
    else void requestCapture()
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

  function updateFrameRate(option: FrameRateOption) {
    setFrameRate(option)
    saveFrameRate(option)
  }

  function interactWithScene() {
    if (!exploring) return
    recordFelipeBoardVisit()
    dispatch('OPEN_INTERACTION')
  }

  return (
    <main className="experience" data-state={state} data-playing={playing}>
      <div className="viewport" ref={viewport} tabIndex={-1} onPointerDown={() => {
        if (exploring && !document.pointerLockElement) void requestCapture()
      }}>
        <SceneErrorBoundary>
          <Canvas
            aria-label="Ambiente 3D da taverna"
            gl={{ antialias: false, powerPreference: 'low-power' }}
            shadows="percentage"
            dpr={1}
            frameloop="never"
            events={cameraAimEvents}
            onCreated={({ get }) => { getSceneState.current = get }}
            fallback={<p className="scene-unavailable">A cena requer um navegador com WebGL 2.</p>}
          >
            <PerspectiveCamera makeDefault fov={tavernFieldOfView} near={0.08} far={200} />
            <CinematicCamera state={state} dispatch={dispatch} />
            <NpcFocusCamera target={npc} onFocused={setFocusedNpc} />
            <FrameBudget fps={sceneFps} idleFps={exploring && doorClosure !== 'closing' ? frameRate.idle : undefined} sceneReady={ready} />
            <Lighting />
            <PixelatedRenderer sceneReady={ready} doorMoving={state === 'DOOR_OPENING' || doorClosure === 'closing'} />
            <Suspense fallback={null}>
              <Physics gravity={[0, -9.81, 0]} updatePriority={-1} paused={paused || state === 'INTERACTING'}>
                <LandingScene state={state} />
                <TavernScene onInteract={interactWithScene} state={state} dispatch={dispatch} doorClosing={doorClosure === 'closing'} onDoorClosed={onDoorClosed}
                  ryuInteraction={{ engaged: npc?.id === 'ryu', speaking: ryuSpeaking, onReady: setRyuReady, onPlaying: onRyuPlaying }} />
                <FirstPersonController active={exploring} />
                <TavernSound audio={music} />
                {exploring && <NpcAimObserver onAim={setAimedTarget} doorClosure={doorClosure} />}
                {exploring && catThought && <CatThought {...catThought} />}
                <SceneReady onReady={onReady} />
              </Physics>
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      </div>
      <ExperienceHud
        state={state}
        ready={ready}
        showReticle={exploring}
        aimedTarget={aimedTarget}
        captureNeedsGesture={captureNeedsGesture}
        onStart={start}
      />
      {paused ? (
        <PauseMenu
          onResume={resume}
          volumes={volumes}
          onVolumesChange={updateVolumes}
          frameRate={frameRate}
          onFrameRateChange={updateFrameRate}
        />
      ) : state === 'INTERACTING' && (
        npc
          ? dialogueVisible && <NpcDialogue key={npc.id} npc={npc.id} onClose={closeDialogue} onSpeakingChange={npc.id === 'ryu' ? setRyuSpeaking : undefined} />
          : notice
            ? <NoticePage key={notice.id} notice={notice} onClose={closeDialogue} />
            : <InteractionPanel />
      )}
    </main>
  )
}
