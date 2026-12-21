'use client'

import { colors, type Color } from '../../../FunctionalModel_Assignment4/src/model/card'
import { explainEvents } from '../game/activity'
import { useAppSelector } from '../store'
import UnoCard from './UnoCard'

// The table shows the store; the game screen handles what the player does
type Props = {
  player: string
  myTurn: boolean
  canSayUno: boolean
  busy: boolean
  pendingWild: number | null
  onPlay: (index: number) => void
  onDraw: () => void
  onUno: () => void
  onCatch: (player: string) => void
  onColor: (color: Color) => void
  onCancelColor: () => void
  onRestart: () => void
}

export default function GameTable(props: Props) {
  const { player, myTurn, canSayUno, busy, pendingWild } = props
  const { cards, playable } = useAppSelector((state) => state.cards)
  const currentPlayer = useAppSelector((state) => state.currentPlayer.currentPlayer)
  const { topCard, currentColor } = useAppSelector((state) => state.discardPile)
  const game = useAppSelector((state) => state.ongoingGame.game)
  const playerHands = useAppSelector((state) => state.playerHands.playerHands)

  const winner = game?.winner ?? null
  const opponents = playerHands.filter(({ name }) => name !== player)
  const banner = winner
    ? winner === player
      ? 'You won the round!'
      : `${winner} won the round!`
    : currentPlayer === player
      ? 'Your turn'
      : `Waiting for ${currentPlayer}...`

  return (
    <section aria-label="UNO table">
      <div className="opponents">
        {opponents.map((opponent) => (
          <article
            key={opponent.name}
            className={`opponent ${currentPlayer === opponent.name ? 'active' : ''}`}
          >
            <span className="avatar">{opponent.name.charAt(0).toUpperCase()}</span>
            <div>
              <strong>{opponent.name}</strong>
              <p>Opponent &middot; {opponent.cardCount} cards</p>
            </div>
            {currentPlayer === opponent.name && <span className="badge">Playing</span>}
            {opponent.cardCount === 1 && !winner && (
              <button className="catch" disabled={busy} onClick={() => props.onCatch(opponent.name)}>
                Catch missed UNO!
              </button>
            )}
          </article>
        ))}
      </div>

      <div className="table-center">
        <div className="turn-banner" role="status">
          {banner}
        </div>
        <div className="piles">
          <div>
            <div className="uno-card card-back" aria-label="Draw pile">
              <strong>UNO</strong>
            </div>
            <p>Draw &middot; {game?.drawPileSize}</p>
          </div>
          <div>
            {topCard && <UnoCard card={topCard} />}
            <p>Discard</p>
          </div>
        </div>
        {currentColor && (
          <p className="colour-status">
            <span className={`colour-dot ${currentColor.toLowerCase()}`}></span>
            {currentColor.toLowerCase()} &middot;{' '}
            {game?.direction === 'clockwise' ? 'Clockwise' : 'Counterclockwise'}
          </p>
        )}
        {winner && (
          <button className="primary button-link" onClick={props.onRestart}>
            Set up another game &rarr;
          </button>
        )}
      </div>

      <section className="hand-panel" aria-labelledby="hand-title">
        <div className="hand-heading">
          <h2 id="hand-title">
            {player} <span className="muted">&middot; {cards.length} cards</span>
          </h2>
        </div>
        <p className="muted">Highlighted cards can be played. Choose a colour when playing a wild.</p>
        <div className="hand">
          {cards.map((card, i) => (
            <UnoCard
              key={i}
              card={card}
              interactive
              playable={myTurn && pendingWild === null && playable.includes(i)}
              onPlay={() => props.onPlay(i)}
            />
          ))}
        </div>
        {pendingWild !== null && (
          <fieldset className="colour-picker">
            <legend>Choose the next colour</legend>
            {colors.map((color) => (
              <button
                key={color}
                className={`colour-choice ${color.toLowerCase()}`}
                onClick={() => props.onColor(color)}
              >
                {color.toLowerCase()}
              </button>
            ))}
            <button onClick={props.onCancelColor}>Cancel</button>
          </fieldset>
        )}
        <div className="actions">
          <button className="primary" disabled={!myTurn || pendingWild !== null} onClick={props.onDraw}>
            Draw a card
          </button>
          <button disabled={!canSayUno} onClick={props.onUno}>
            Say UNO!
          </button>
        </div>
      </section>

      <details className="activity" open>
        <summary>Table activity</summary>
        <ol>
          {explainEvents(
            game?.events ?? [],
            playerHands.map(({ name }) => name),
            game?.direction ?? null,
          ).map((event, i) => (
            <li key={i}>{event}</li>
          ))}
        </ol>
      </details>
      <details className="activity">
        <summary>How this table plays</summary>
        <p>
          Match colour, number, or action. Draw Two and Wild Draw Four automatically penalise and
          skip the next player. Reverse acts as Skip with two players. Wild Draw Four is allowed only
          without a card of the current colour.
        </p>
        <p>
          Say UNO before playing down to one card. A missed UNO can be caught by any other player
          before the next play or draw for a four-card penalty. If a drawn card is playable, your
          turn continues.
        </p>
      </details>
    </section>
  )
}
