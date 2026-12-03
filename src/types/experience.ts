export type ExperienceState =
  | 'LANDING'
  | 'DOOR_OPENING'
  | 'ENTERING'
  | 'EXPLORING'
  | 'INTERACTING'

export type ExperienceEvent =
  | 'START'
  | 'DOOR_OPENED'
  | 'ENTRY_COMPLETE'
  | 'OPEN_INTERACTION'
  | 'CLOSE_INTERACTION'
