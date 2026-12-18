import { AnimationMixer, LoopOnce, LoopRepeat } from 'three'
import type { AnimationAction, AnimationClip, Object3D } from 'three'

const clipNames = {
  playing: 'Ryu_Play_Ocarina',
  lowering: 'Ryu_Stop_Playing',
  waiting: 'Ryu_Dialogue_Idle',
  talking: 'Ryu_Dialogue_Talk',
  raising: 'Ryu_Resume_Playing',
} as const

export type RyuPhase = keyof typeof clipNames
const phases = Object.keys(clipNames) as RyuPhase[]

function isTransition(phase: RyuPhase) {
  return phase === 'lowering' || phase === 'raising'
}

export class RyuAnimation {
  readonly mixer: AnimationMixer
  phase: RyuPhase = 'playing'
  private readonly actions: Record<RyuPhase, AnimationAction>
  private outgoing?: AnimationAction
  private fadeRemaining = 0

  static create(root: Object3D, clips: AnimationClip[]) {
    if (!phases.every((phase) => clips.some((clip) => clip.name === clipNames[phase]))) return null
    return new RyuAnimation(root, clips)
  }

  private constructor(private readonly root: Object3D, clips: AnimationClip[]) {
    this.mixer = new AnimationMixer(root)
    this.actions = Object.fromEntries(phases.map((phase) => {
      const clip = clips.find((item) => item.name === clipNames[phase])!
      const action = this.mixer.clipAction(clip)
      action.setLoop(isTransition(phase) ? LoopOnce : LoopRepeat, isTransition(phase) ? 1 : Infinity)
      action.clampWhenFinished = isTransition(phase)
      return [phase, action]
    })) as Record<RyuPhase, AnimationAction>
    this.actions.playing.play()
    this.mixer.update(0)
  }

  private change(phase: RyuPhase, time = 0, fade = 0.16) {
    if (phase === this.phase) return
    this.outgoing?.stop()
    this.outgoing = undefined
    const previous = this.actions[this.phase]
    const next = this.actions[phase]
    next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play()
    next.time = time
    if (fade > 0) {
      previous.stopFading().setEffectiveWeight(1).fadeOut(fade)
      next.fadeIn(fade)
      this.outgoing = previous
      this.fadeRemaining = fade
    } else previous.stop()
    this.phase = phase
  }

  private reverse(phase: 'lowering' | 'raising') {
    const current = this.actions[this.phase]
    const progress = current.time / current.getClip().duration
    this.change(phase, (1 - progress) * this.actions[phase].getClip().duration, 0)
  }

  advance(delta: number, engaged: boolean, speaking: boolean) {
    if (engaged) {
      if (this.phase === 'raising') this.reverse('lowering')
      else if (this.phase === 'playing') this.change('lowering')
      else if (this.phase === 'waiting' && speaking) this.change('talking')
      else if (this.phase === 'talking' && !speaking) this.change('waiting')
    } else if (this.phase === 'lowering') this.reverse('raising')
    else if (this.phase === 'waiting' || this.phase === 'talking') this.change('raising')

    this.mixer.update(delta)
    if (this.outgoing) {
      this.fadeRemaining -= delta
      if (this.fadeRemaining <= 0) {
        this.outgoing.stop()
        this.outgoing = undefined
      }
    }
    const current = this.actions[this.phase]
    if (isTransition(this.phase) && current.time >= current.getClip().duration) {
      this.change(this.phase === 'lowering' ? 'waiting' : 'playing', 0, 0)
      this.mixer.update(0)
    }
  }

  dispose() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.root)
  }
}
