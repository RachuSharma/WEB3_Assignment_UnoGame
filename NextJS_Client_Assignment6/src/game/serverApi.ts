import 'server-only'
import { GAME_STATE_FIELDS, toGameState, type GameStateDTO } from './cards'
import { GRAPHQL_HTTP } from './config'
import type { GameState } from './types'

// Used only by server components: a plain HTTP request to the GraphQL server,
// without Apollo or WebSockets, which only belong in the browser

export class GameNotFoundError extends Error {}

export async function fetchGame(id: string, player: string): Promise<GameState> {
  const response = await fetch(GRAPHQL_HTTP, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: `query Game($id: ID!, $player: String!) {
        game(id: $id, player: $player) { ...GameStateFields }
      }
      ${GAME_STATE_FIELDS}`,
      variables: { id, player },
    }),
    // The game changes all the time, so it must never be cached
    cache: 'no-store',
  })
  const result: { data?: { game: GameStateDTO | null }; errors?: { message: string }[] } =
    await response.json()
  // The server answers unknown games and players who are not in the game with an error
  if (result.errors?.length || !result.data?.game)
    throw new GameNotFoundError(result.errors?.[0]?.message ?? 'Game not found')
  return toGameState(result.data.game)
}
