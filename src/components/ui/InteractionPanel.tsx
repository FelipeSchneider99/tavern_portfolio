import { bountyBoard } from '../../data/interactions'

export function InteractionPanel() {
  return (
    <section className="interaction-panel reading-panel" aria-labelledby="interaction-title">
      <h2 id="interaction-title">{bountyBoard.title}</h2>
      <p>{bountyBoard.description}</p>
      <p className="reading-shortcut"><kbd>E</kbd> Voltar à exploração</p>
    </section>
  )
}
