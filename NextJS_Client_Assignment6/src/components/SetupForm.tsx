'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import type { GameState } from '../game/types'
import { watchPendingGames } from '../game/unoGame'
import * as uno from '../game/unoClient'
import { useAppDispatch, useAppSelector } from '../store'

// The interactive part of the static setup page. The list of open games changes all the time,
// so it is not part of the static HTML: it is loaded and kept up to date in the browser
export default function SetupForm() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const pendingGames = useAppSelector((state) => state.pendingGames.games)
  const [name, setName] = useState('')
  const [players, setPlayers] = useState(2)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const playerName = name.trim()
  const valid = playerName.length > 0 && playerName.length <= 30

  // Runs only in the browser; the cleanup closes the subscription when the page is left
  useEffect(() => dispatch(watchPendingGames()), [dispatch])

  async function enter(action: () => Promise<GameState>) {
    if (!valid || busy) return
    setError('')
    setBusy(true)
    try {
      const game = await action()
      router.push(`/game/${encodeURIComponent(game.id)}/${encodeURIComponent(playerName)}`)
    } catch (cause) {
      setError(uno.errorMessage(cause))
      setBusy(false)
    }
  }
  function create(event: FormEvent) {
    event.preventDefault()
    enter(() => uno.create_game(playerName, players))
  }
  const join = (id: string) => enter(() => uno.join_game(id, playerName))

  return (
    <>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <form onSubmit={create}>
        <label htmlFor="player-name">Your name</label>
        <input
          id="player-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={30}
          required
          autoComplete="nickname"
          placeholder="Enter your name"
        />
        <label htmlFor="player-count">New game</label>
        <select
          id="player-count"
          value={players}
          onChange={(event) => setPlayers(Number(event.target.value))}
        >
          <option value={2}>2 players &middot; 1 opponent</option>
          <option value={3}>3 players &middot; 2 opponents</option>
          <option value={4}>4 players &middot; 3 opponents</option>
        </select>
        <button className="primary" disabled={!valid || busy} type="submit">
          Create game &rarr;
        </button>
      </form>
      <h2 id="open-games">Join a game</h2>
      {pendingGames.length ? (
        <ul className="game-list" aria-labelledby="open-games">
          {pendingGames.map((pending) => (
            <li key={pending.id}>
              <div>
                <strong>{pending.creator}&apos;s game</strong>
                <p className="muted">
                  {pending.players.length} of {pending.numberOfPlayers} players &middot;{' '}
                  {pending.players.join(', ')}
                </p>
              </div>
              <button
                disabled={!valid || busy || pending.players.includes(playerName)}
                onClick={() => join(pending.id)}
              >
                Join
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No games are waiting for players. Create one above.</p>
      )}
    </>
  )
}
