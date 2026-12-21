'use client'

import { useAppSelector } from '../store'

export default function WaitingRoom({ player }: { player: string }) {
  const game = useAppSelector((state) => state.ongoingGame.game)
  const playerHands = useAppSelector((state) => state.playerHands.playerHands)

  return (
    <section className="panel setup" aria-labelledby="waiting-title">
      <p className="round-status">WAITING FOR PLAYERS</p>
      <h1 id="waiting-title">
        {playerHands.length} of {game?.numberOfPlayers} players
      </h1>
      <ol className="player-list">
        {playerHands.map(({ name }) => (
          <li key={name}>
            {name} {name === player && <span className="muted">(you)</span>}
          </li>
        ))}
      </ol>
      <p className="muted">
        Others can join this game from the setup screen. The round starts as soon as everyone has
        joined.
      </p>
    </section>
  )
}
