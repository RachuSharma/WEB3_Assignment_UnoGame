'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import GameTable from './GameTable'
import WaitingRoom from './WaitingRoom'
import {
  cancelColor,
  catchPlayer,
  chooseCard,
  chooseColor,
  draw,
  sayUno,
  selectCanSayUno,
  selectMyTurn,
  watchGame,
} from '../game/unoGame'
import { useAppDispatch, useAppSelector } from '../store'

// The game screen. Its first render (on the server and during hydration) uses the game the
// server loaded; after hydration it follows the game live and sends the player's actions
export default function GameView({ id, player }: { id: string; player: string }) {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const game = useAppSelector((state) => state.ongoingGame.game)
  const { error, notice, busy, pendingWild } = useAppSelector((state) => state.ui)
  const myTurn = useAppSelector(selectMyTurn(id, player))
  const canSayUno = useAppSelector(selectCanSayUno(id, player))
  const toSetup = () => router.push('/')

  // The subscription belongs to this screen and stops when it is left
  useEffect(() => dispatch(watchGame(id, player)), [dispatch, id, player])

  return (
    <>
      {error && (
        <div className="error" role="alert">
          {error} <button onClick={toSetup}>Return to setup</button>
        </div>
      )}
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      {game?.id === id ? (
        game.pending ? (
          <WaitingRoom player={player} />
        ) : (
          <GameTable
            player={player}
            myTurn={myTurn}
            canSayUno={canSayUno}
            busy={busy}
            pendingWild={pendingWild}
            onPlay={(index) => dispatch(chooseCard(id, player, index))}
            onDraw={() => dispatch(draw(id, player))}
            onUno={() => dispatch(sayUno(id, player))}
            onCatch={(accused) => dispatch(catchPlayer(id, player, accused))}
            onColor={(color) => dispatch(chooseColor(id, player, color))}
            onCancelColor={() => dispatch(cancelColor())}
            onRestart={toSetup}
          />
        )
      ) : (
        !error && <p className="muted">Loading the game...</p>
      )}
    </>
  )
}
