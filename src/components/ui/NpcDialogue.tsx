import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { npcDialogues } from '../../data/npcDialogues'
import type { DialogueNode, DialogueOption, NpcDialogueScript, NpcId } from '../../data/npcDialogues'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { readDialogueProgress, saveDialogueProgress } from '../../systems/DialogueProgress'
import type { DialogueProgress } from '../../systems/DialogueProgress'

type View = { trail: readonly [DialogueNode, ...DialogueNode[]]; line: number; reveal?: boolean }
type Choice = { id: string; label: string; explored?: boolean; select: () => void }

const nodeProgress = (id: string) => 'node:' + id

function openConversation(script: NpcDialogueScript, progress: DialogueProgress): DialogueNode {
  if (!progress.hasMet || !script.returnGreeting) {
    return { lines: script.greeting, topics: script.topics }
  }

  const lines: [string, ...string[]] = [script.returnGreeting]
  const graph = script.graph
  if (graph && progress.exploredTopics.includes(nodeProgress(graph.promiseReminder.node))) {
    lines.push(graph.promiseReminder.line)
  }
  if (graph && progress.visitedMissionBoard) {
    const followedUp = graph.boardFollowUp.topics?.some(({ id }) => progress.exploredTopics.includes(id))
    lines.push(...(followedUp ? [graph.boardReminder] : graph.boardFollowUp.lines))
    return { lines, topics: graph.boardFollowUp.topics }
  }
  return { lines, topics: script.topics }
}

export function NpcDialogue({ npc, onClose, onSpeakingChange }: {
  npc: NpcId
  onClose: (capture?: boolean) => void
  onSpeakingChange?: (speaking: boolean) => void
}) {
  const dialogue = npcDialogues[npc]
  const [progress, setProgress] = useState(() => readDialogueProgress(npc))
  const [fast, setFast] = useState(false)
  const [view, setView] = useState<View>(() => ({
    trail: [openConversation(dialogue, progress)],
    line: 0,
  }))
  const turns = useRef(0)
  const frame = view.trail[view.trail.length - 1]
  const hasNextLine = view.line < frame.lines.length - 1

  useEffect(() => {
    if (dialogue.returnGreeting && !progress.hasMet) {
      saveDialogueProgress(npc, { ...progress, hasMet: true })
    }
  }, [dialogue.returnGreeting, npc, progress])

  function remember(...ids: string[]) {
    const unseen = ids.filter((id) => !progress.exploredTopics.includes(id))
    if (unseen.length) {
      const updated = { ...progress, hasMet: true, exploredTopics: [...progress.exploredTopics, ...unseen] }
      saveDialogueProgress(npc, updated)
      setProgress(updated)
    }
  }

  function selectTopic(topic: DialogueOption) {
    const graph = dialogue.graph
    if ('next' in topic) {
      if (topic.next === 'RETORNAR_MENU') {
        remember(topic.id)
        const [root] = view.trail
        setView({ trail: [{ ...root, topics: dialogue.topics }], line: root.lines.length - 1, reveal: true })
        return
      }
      const node = graph?.nodes[topic.next]
      if (!graph || !node) return
      const seenId = nodeProgress(topic.next)
      const seen = progress.exploredTopics.includes(seenId)
      remember(topic.id, seenId)
      const repeat = topic.next === graph.longFarewell.node && turns.current >= 4
        ? graph.longFarewell.line
        : seen ? node.repeat : undefined
      turns.current += 1
      setView({ trail: [...view.trail, { ...node, lines: repeat ? [repeat] : node.lines }], line: 0 })
      return
    }

    const explored = progress.exploredTopics.includes(topic.id)
    if (topic.repeat) remember(topic.id)
    setView({
      trail: [...view.trail, { ...topic, lines: explored && topic.repeat ? [topic.repeat] : topic.lines }],
      line: 0,
    })
  }

  function escape(complete: boolean) {
    if (view.trail.length === 1 && !hasNextLine && complete) {
      onClose(false)
      return
    }
    const [root] = view.trail
    setView({ trail: [root], line: root.lines.length - 1, reveal: true })
  }

  const choices: Choice[] = []
  if (hasNextLine) {
    choices.push({ id: 'continue', label: 'Continuar', select: () => setView({ trail: view.trail, line: view.line + 1 }) })
  } else if (frame.farewell) {
    choices.push({ id: 'end', label: 'Continuar', select: () => onClose() })
  } else if (dialogue.graph && !frame.topics && view.trail.length > 1) {
    choices.push({
      id: 'back', label: 'Continuar', select: () => {
        const [root, ...rest] = view.trail
        const trail = [root, ...rest.slice(0, -1)] as const
        setView({ trail, line: trail[trail.length - 1].lines.length - 1, reveal: true })
      },
    })
  } else {
    choices.push(...(frame.topics ?? []).map((topic) => ({
      id: topic.id,
      label: topic.label,
      explored: progress.exploredTopics.includes(topic.id),
      select: () => selectTopic(topic),
    })))
  }

  return (
    <DialogueBox
      key={`${view.trail.length}:${view.line}:${choices[0]?.id ?? ''}`}
      name={dialogue.name}
      text={frame.lines[view.line]}
      reveal={view.reveal}
      choices={choices}
      fast={fast}
      onToggleSpeed={() => setFast((value) => !value)}
      onEscape={escape}
      onSpeakingChange={onSpeakingChange}
      atRootMenu={view.trail.length === 1 && !hasNextLine}
    />
  )
}

function DialogueBox({ name, text, reveal, choices, fast, onToggleSpeed, onEscape, atRootMenu, onSpeakingChange }: {
  name: string
  text: string
  reveal?: boolean
  choices: readonly Choice[]
  fast: boolean
  onToggleSpeed: () => void
  onEscape: (complete: boolean) => void
  atRootMenu: boolean
  onSpeakingChange?: (speaking: boolean) => void
}) {
  const reducedMotion = useReducedMotion()
  const [shown, setShown] = useState(0)
  const [selected, setSelected] = useState(0)
  const box = useRef<HTMLElement>(null)
  const activeChoice = useRef<HTMLButtonElement>(null)
  const glyphs = Array.from(text)
  const complete = Boolean(reveal || reducedMotion || shown >= glyphs.length)

  useEffect(() => {
    onSpeakingChange?.(!complete)
  }, [complete, onSpeakingChange])

  useLayoutEffect(() => {
    box.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (complete) return
    const timer = window.setInterval(() => setShown((count) => Math.min(count + 1, glyphs.length)), fast ? 12 : 24)
    return () => window.clearInterval(timer)
  }, [complete, fast, glyphs.length])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape') {
        event.preventDefault()
        if (!event.repeat) onEscape(complete)
        return
      }

      const previous = event.code === 'KeyW'
      const next = event.code === 'KeyS'
      if (complete && choices.length && (previous || next)) {
        event.preventDefault()
        const step = previous ? -1 : 1
        setSelected((index) => (index + step + choices.length) % choices.length)
        box.current?.focus({ preventScroll: true })
        return
      }

      if (event.code !== 'KeyE' && event.code !== 'Enter') return
      if (!event.repeat && event.code === 'Enter' && event.target instanceof HTMLButtonElement &&
        box.current?.contains(event.target)) return
      event.preventDefault()
      if (event.repeat) return
      if (complete) choices[selected]?.select()
      else setShown(glyphs.length)
    }

    // Leaving pointer lock can move focus outside the dialogue.
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [choices, complete, glyphs.length, onEscape, selected])

  useEffect(() => {
    activeChoice.current?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  return (
    <section
      className="npc-dialogue"
      role="dialog"
      aria-labelledby="npc-dialogue-name"
      aria-describedby="npc-dialogue-text"
      ref={box}
      tabIndex={-1}
    >
      <h2 id="npc-dialogue-name">{name}</h2>
      <div className="npc-dialogue-body">
        <p className="npc-dialogue-line" aria-hidden="true">{complete ? text : glyphs.slice(0, shown).join('')}</p>
        <p id="npc-dialogue-text" className="visually-hidden">{text}</p>
        {complete && choices.length > 0 && (
          <div className="npc-dialogue-choices" role="group" aria-label="Opções de diálogo">
            {choices.map(({ id, label, explored, select }, index) => (
              <button
                key={id}
                type="button"
                ref={selected === index ? activeChoice : undefined}
                data-selected={selected === index}
                data-explored={explored || undefined}
                onFocus={() => setSelected(index)}
                onClick={select}
              >
                {label}
                {explored && <span className="visually-hidden"> (assunto explorado)</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="npc-dialogue-footer">
        <p className="npc-dialogue-help">
          {complete && choices.length > 1 && <><kbd>W S</kbd> escolher <span aria-hidden="true">·</span> </>}
          {(!complete || choices.length > 0) && (
            <><kbd>E</kbd> ou <kbd>Enter</kbd> {complete ? 'confirmar' : 'ler tudo'} <span aria-hidden="true">·</span> </>
          )}
          <kbd>Esc</kbd> {atRootMenu && complete ? 'fechar' : 'voltar ao início'}
        </p>
        {!reducedMotion && (
          <button
            type="button"
            className="npc-dialogue-speed"
            aria-label="Velocidade da fala em 2×"
            aria-pressed={fast}
            title={fast ? 'Voltar para 1×' : 'Acelerar para 2×'}
            onClick={onToggleSpeed}
          />
        )}
      </div>
    </section>
  )
}
