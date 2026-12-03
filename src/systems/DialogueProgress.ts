import type { NpcId } from '../data/npcDialogues'

type DialogueProgress = {
  hasMet: boolean
  exploredTopics: readonly string[]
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
    if (value && typeof value === 'object' && 'hasMet' in value && value.hasMet === true
      && 'exploredTopics' in value && Array.isArray(value.exploredTopics)) {
      return { hasMet: true, exploredTopics: value.exploredTopics.filter((id) => typeof id === 'string') }
    }
  } catch {
    // The session fallback also works when storage is unavailable.
  }
  return emptyProgress
}

export function saveDialogueProgress(npc: NpcId, progress: DialogueProgress) {
  session.set(npc, progress)
  try {
    localStorage.setItem(storageKey(npc), JSON.stringify(progress))
  } catch {
    // Keep the in-memory copy when the browser blocks storage.
  }
}
