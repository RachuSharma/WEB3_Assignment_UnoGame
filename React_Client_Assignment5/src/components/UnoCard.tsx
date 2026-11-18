import type { Card } from '../../../FunctionalModel_Assignment4/src/model/card'

type Props = {
  card: Card
  playable?: boolean
  interactive?: boolean
  onPlay?: () => void
}

const symbols = { SKIP: '⊘', REVERSE: '⇄', DRAW: '+2', WILD: 'W', 'WILD DRAW': '+4' }

export default function UnoCard({ card, playable, interactive, onPlay }: Props) {
  const label = card.type === 'NUMBERED' ? String(card.number) : symbols[card.type]
  const colour = 'color' in card ? card.color.toLowerCase() : 'wild'
  const description = `${colour} ${card.type === 'NUMBERED' ? card.number : card.type}`
  const face = (
    <>
      <span className="corner">{label}</span>
      <strong>{label}</strong>
      <span className="corner bottom">{label}</span>
    </>
  )

  if (interactive)
    return (
      <button
        className={`uno-card ${colour}`}
        disabled={!playable}
        aria-label={`Play ${description}`}
        onClick={onPlay}
      >
        {face}
      </button>
    )
  return (
    <div className={`uno-card ${colour}`} role="img" aria-label={description}>
      {face}
    </div>
  )
}
