import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import GameView from '../../../../components/GameView'
import StoreProvider from '../../../../components/StoreProvider'
import { fetchGame, GameNotFoundError } from '../../../../game/serverApi'

type Props = { params: Promise<{ id: string; player: string }> }

// Dynamic page (SSR): the route has parameters, so Next.js renders it on every request.
// The server component loads this player's view of the game, so the cards are already in
// the HTML; the client components take over after hydration and follow the game live
export default async function GamePage({ params }: Props) {
  const { id, player } = await names(params)
  const game = await fetchGame(id, player).catch((error) => {
    if (error instanceof GameNotFoundError) notFound()
    throw error
  })
  return (
    // key: another game or player in the address starts a new store and subscription
    <StoreProvider key={`${id}/${player}`} initialGame={{ state: game, player }}>
      <GameView id={id} player={player} />
    </StoreProvider>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { player } = await names(params)
  return { title: `UNO - ${player}` }
}

// The game id and player name come from the address, which encodes spaces and other characters
async function names(params: Props['params']) {
  const { id, player } = await params
  return { id: decodeURIComponent(id), player: decodeURIComponent(player) }
}
