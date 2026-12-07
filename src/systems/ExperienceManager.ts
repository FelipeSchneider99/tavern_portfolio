import type { ExperienceEvent, ExperienceState } from '../types/experience'

const transitions: Record<ExperienceState, Partial<Record<ExperienceEvent, ExperienceState>>> = {
  LANDING: { START: 'APPROACHING' },
  APPROACHING: { APPROACH_COMPLETE: 'DOOR_OPENING' },
  DOOR_OPENING: { DOOR_OPENED: 'ENTERING' },
  ENTERING: { ENTRY_COMPLETE: 'EXPLORING' },
  EXPLORING: { OPEN_INTERACTION: 'INTERACTING' },
  INTERACTING: { CLOSE_INTERACTION: 'EXPLORING' },
}

export function experienceReducer(state: ExperienceState, event: ExperienceEvent): ExperienceState {
  return transitions[state][event] ?? state
}
