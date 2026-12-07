export type ExperienceState =
  | 'LANDING'
  | 'APPROACHING'
  | 'DOOR_OPENING'
  | 'ENTERING'
  | 'EXPLORING'
  | 'INTERACTING'

export type ExperienceEvent =
  | 'START'
  | 'APPROACH_COMPLETE'
  | 'DOOR_OPENED'
  | 'ENTRY_COMPLETE'
  | 'OPEN_INTERACTION'
  | 'CLOSE_INTERACTION'
