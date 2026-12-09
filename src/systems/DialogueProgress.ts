import type { NpcId } from '../data/npcDialogues'

export type DialogueProgress = {
  hasMet: boolean
  exploredTopics: readonly string[]
  visitedMissionBoard?: boolean
}

const session = new Map<NpcId, DialogueProgress>()
const emptyProgress: DialogueProgress = { hasMet: false, exploredTopics: [] }
const storageKey = (npc: NpcId) => `tavern.dialogue.v1.${npc}`

export function readDialogueProgress(npc: NpcId): DialogueProgress {
  const progress = session.get(npc)
  if (progress) return progress

  try {
    const stored = localStorage.getItem(storageKey(npc))
    if (!stored) return emptyProgress
    const value: unknown = JSON.parse(stored)
    if (value && typeof value === 'object' && 'hasMet' in value && typeof value.hasMet === 'boolean'
      && 'exploredTopics' in value && Array.isArray(value.exploredTopics)) {
      return {
        hasMet: value.hasMet,
        exploredTopics: value.exploredTopics.filter((id) => typeof id === 'string'),
        visitedMissionBoard: 'visitedMissionBoard' in value && value.visitedMissionBoard === true,
      }
    }
  } catch {
    // The session fallback also works when storage is unavailable.
  }
  return emptyProgress
}

export function recordFelipeBoardVisit() {
  const progress = readDialogueProgress('felipe')
  if (!progress.visitedMissionBoard) {
    saveDialogueProgress('felipe', { ...progress, visitedMissionBoard: true })
  }
}

export function saveDialogueProgress(npc: NpcId, progress: DialogueProgress) {
  session.set(npc, progress)
  try {
    localStorage.setItem(storageKey(npc), JSON.stringify(progress))
  } catch {
    // Keep the in-memory copy when the browser blocks storage.
  }
}
