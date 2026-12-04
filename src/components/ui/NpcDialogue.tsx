import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { npcDialogues } from '../../data/npcDialogues'
import type { DialogueTopic, NpcId } from '../../data/npcDialogues'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { readDialogueProgress, saveDialogueProgress } from '../../systems/DialogueProgress'

type Frame = Pick<DialogueTopic, 'lines' | 'topics' | 'farewell'>
type View = { trail: readonly [Frame, ...Frame[]]; line: number; reveal?: boolean }
type Choice = { id: string; label: string; explored?: boolean; select: () => void }

export function NpcDialogue({ npc, onClose }: { npc: NpcId; onClose: (capture?: boolean) => void }) {
  const dialogue = npcDialogues[npc]
  const [progress, setProgress] = useState(() => readDialogueProgress(npc))
  const [fast, setFast] = useState(false)
  const [view, setView] = useState<View>(() => ({
    trail: [{
      lines: progress.hasMet && dialogue.returnGreeting ? [dialogue.returnGreeting] : dialogue.greeting,
      topics: dialogue.topics,
    }],
    line: 0,
  }))
  const frame = view.trail[view.trail.length - 1]
  const hasNextLine = view.line < frame.lines.length - 1

  useEffect(() => {
    if (dialogue.returnGreeting && !progress.hasMet) {
      saveDialogueProgress(npc, { ...progress, hasMet: true })
    }
  }, [dialogue.returnGreeting, npc, progress])

  function selectTopic(topic: DialogueTopic) {
    const explored = progress.exploredTopics.includes(topic.id)
    if (topic.repeat && !explored) {
      const updated = { hasMet: true, exploredTopics: [...progress.exploredTopics, topic.id] }
      saveDialogueProgress(npc, updated)
      setProgress(updated)
    }
    const next: Frame = {
      lines: explored && topic.repeat ? [topic.repeat] : topic.lines,
      topics: topic.topics,
      farewell: topic.farewell,
    }
    setView({ trail: [...view.trail, next], line: 0 })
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
    choices.push({ id: 'end', label: 'Continuar', select: onClose })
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
      key={`${view.trail.length}:${view.line}`}
      name={dialogue.name}
      text={frame.lines[view.line]}
      reveal={view.reveal}
      choices={choices}
      fast={fast}
      onToggleSpeed={() => setFast((value) => !value)}
      onEscape={escape}
      atRootMenu={view.trail.length === 1 && !hasNextLine}
    />
  )
}

function DialogueBox({ name, text, reveal, choices, fast, onToggleSpeed, onEscape, atRootMenu }: {
  name: string
  text: string
  reveal?: boolean
  choices: readonly Choice[]
  fast: boolean
  onToggleSpeed: () => void
  onEscape: (complete: boolean) => void
  atRootMenu: boolean
}) {
  const reducedMotion = useReducedMotion()
  const [shown, setShown] = useState(0)
  const [selected, setSelected] = useState(0)
  const box = useRef<HTMLElement>(null)
  const activeChoice = useRef<HTMLButtonElement>(null)
  const glyphs = Array.from(text)
  const complete = Boolean(reveal || reducedMotion || shown >= glyphs.length)

  useLayoutEffect(() => {
    box.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (complete) return
    const timer = window.setInterval(() => setShown((count) => Math.min(count + 1, glyphs.length)), fast ? 12 : 24)
    return () => window.clearInterval(timer)
  }, [complete, fast, glyphs.length])

  useEffect(() => {
    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || event.repeat || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      onEscape(complete)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [complete, onEscape])

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
    if (complete && choices.length && (event.code === 'ArrowUp' || event.code === 'ArrowDown')) {
      event.preventDefault()
      const step = event.code === 'ArrowUp' ? -1 : 1
      const next = (selected + step + choices.length) % choices.length
      setSelected(next)
      box.current?.focus({ preventScroll: true })
    } else if (!event.repeat && (event.code === 'KeyE' || event.code === 'Enter')) {
      if (event.code === 'Enter' && event.target instanceof HTMLButtonElement) return
      event.preventDefault()
      if (complete) choices[selected]?.select()
      else setShown(glyphs.length)
    }
  }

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
      onKeyDown={onKeyDown}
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
          {complete && choices.length > 1 && <><kbd>↑ ↓</kbd> escolher <span aria-hidden="true">·</span> </>}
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
