import {
  ApolloClient,
  ApolloLink,
  gql,
  HttpLink,
  InMemoryCache,
  type DocumentNode,
} from '@apollo/client'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { getMainDefinition } from '@apollo/client/utilities'
import { createClient } from 'graphql-ws'
import { filter, map, type Observable } from 'rxjs'
import {
  actionCard,
  cardNumbers,
  isColor,
  numberedCard,
  wildCard,
  type Card,
  type CardNumber,
  type Color,
} from '../../../FunctionalModel_Assignment4/src/model/card'
import type { GameState, PendingGame } from './types'

type CardDTO = { type: string; color: string | null; number: number | null }
type GameStateDTO = Omit<GameState, 'hand' | 'discardTop'> & {
  hand: CardDTO[]
  discardTop: CardDTO | null
}

const httpLink = new HttpLink({ uri: 'http://localhost:4000/graphql' })
const wsLink = new GraphQLWsLink(
  createClient({ url: 'ws://localhost:4000/graphql' }),
)

// Subscriptions travel over the WebSocket, queries and mutations over HTTP
const link = ApolloLink.split(
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    )
  },
  wsLink,
  httpLink,
)

// The server sends complete snapshots, so nothing needs to be cached
const apolloClient = new ApolloClient({ link, cache: new InMemoryCache() })

async function query<T>(query: DocumentNode, variables?: object): Promise<T> {
  const result = await apolloClient.query<T>({
    query,
    variables,
    fetchPolicy: 'no-cache',
  })
  if (result.error) throw result.error
  return result.data as T
}

async function mutate<T>(mutation: DocumentNode, variables?: object): Promise<T> {
  const result = await apolloClient.mutate<T>({
    mutation,
    variables,
    fetchPolicy: 'no-cache',
  })
  if (result.error) throw result.error
  return result.data as T
}

const GAME_STATE = gql`
  fragment CardFields on Card {
    type
    color
    number
  }
  fragment GameStateFields on GameState {
    id
    version
    pending
    numberOfPlayers
    players {
      name
      cardCount
    }
    hand {
      ...CardFields
    }
    playable
    discardTop {
      ...CardFields
    }
    currentColor
    direction
    playerInTurn
    drawPileSize
    winner
    events
  }
`

const PENDING_GAME = gql`
  fragment PendingGameFields on PendingGame {
    id
    creator
    numberOfPlayers
    players
  }
`

// Builds a card with the Assignment 4 (functional) model's constructors
function toCard({ type, color, number }: CardDTO): Card {
  if (type === 'WILD' || type === 'WILD DRAW') return wildCard(type)
  if (!isColor(color)) throw new Error(`Invalid card color: ${color}`)
  if (type === 'SKIP' || type === 'REVERSE' || type === 'DRAW')
    return actionCard(type, color)
  if (type === 'NUMBERED' && cardNumbers.includes(number as CardNumber))
    return numberedCard(color, number as CardNumber)
  throw new Error(`Invalid card: ${type}`)
}

function toGameState({ hand, discardTop, ...rest }: GameStateDTO): GameState {
  return {
    ...rest,
    hand: hand.map(toCard),
    discardTop: discardTop ? toCard(discardTop) : null,
  }
}

// Queries
export async function pending_games(): Promise<PendingGame[]> {
  const data = await query<{ pending_games: PendingGame[] }>(gql`
    query PendingGames {
      pending_games {
        ...PendingGameFields
      }
    }
    ${PENDING_GAME}
  `)
  return data.pending_games
}

export async function game(id: string, player: string): Promise<GameState> {
  const data = await query<{ game: GameStateDTO }>(
    gql`
      query Game($id: ID!, $player: String!) {
        game(id: $id, player: $player) {
          ...GameStateFields
        }
      }
      ${GAME_STATE}
    `,
    { id, player },
  )
  return toGameState(data.game)
}

// Mutations
export async function create_game(
  creator: string,
  numberOfPlayers: number,
): Promise<GameState> {
  const data = await mutate<{ create_game: GameStateDTO }>(
    gql`
      mutation CreateGame($creator: String!, $numberOfPlayers: Int!) {
        create_game(creator: $creator, numberOfPlayers: $numberOfPlayers) {
          ...GameStateFields
        }
      }
      ${GAME_STATE}
    `,
    { creator, numberOfPlayers },
  )
  return toGameState(data.create_game)
}

export async function join_game(
  id: string,
  player: string,
): Promise<GameState> {
  const data = await mutate<{ join_game: GameStateDTO }>(
    gql`
      mutation JoinGame($id: ID!, $player: String!) {
        join_game(id: $id, player: $player) {
          ...GameStateFields
        }
      }
      ${GAME_STATE}
    `,
    { id, player },
  )
  return toGameState(data.join_game)
}

export async function play_card(
  id: string,
  player: string,
  cardIndex: number,
  color?: Color,
): Promise<GameState> {
  const data = await mutate<{ play_card: GameStateDTO }>(
    gql`
      mutation PlayCard(
        $id: ID!
        $player: String!
        $cardIndex: Int!
        $color: Color
      ) {
        play_card(
          id: $id
          player: $player
          cardIndex: $cardIndex
          color: $color
        ) {
          ...GameStateFields
        }
      }
      ${GAME_STATE}
    `,
    { id, player, cardIndex, color },
  )
  return toGameState(data.play_card)
}

export async function draw_card(
  id: string,
  player: string,
): Promise<GameState> {
  const data = await mutate<{ draw_card: GameStateDTO }>(
    gql`
      mutation DrawCard($id: ID!, $player: String!) {
        draw_card(id: $id, player: $player) {
          ...GameStateFields
        }
      }
      ${GAME_STATE}
    `,
    { id, player },
  )
  return toGameState(data.draw_card)
}

export async function say_uno(id: string, player: string): Promise<GameState> {
  const data = await mutate<{ say_uno: GameStateDTO }>(
    gql`
      mutation SayUno($id: ID!, $player: String!) {
        say_uno(id: $id, player: $player) {
          ...GameStateFields
        }
      }
      ${GAME_STATE}
    `,
    { id, player },
  )
  return toGameState(data.say_uno)
}

export async function catch_uno(
  id: string,
  player: string,
  accused: string,
): Promise<boolean> {
  const data = await mutate<{ catch_uno: boolean }>(
    gql`
      mutation CatchUno($id: ID!, $player: String!, $accused: String!) {
        catch_uno(id: $id, player: $player, accused: $accused)
      }
    `,
    { id, player, accused },
  )
  return data.catch_uno
}

// Subscriptions are RxJS Observables: Apollo Client 4 returns them directly,
// and map/filter turn the raw server messages into our own types
export function pendingGames$(): Observable<PendingGame[]> {
  return apolloClient
    .subscribe<{ pending_games_updated: PendingGame[] }>({
      query: gql`
        subscription PendingGamesUpdated {
          pending_games_updated {
            ...PendingGameFields
          }
        }
        ${PENDING_GAME}
      `,
      fetchPolicy: 'no-cache',
    })
    .pipe(
      filter((result) => result.data != null),
      map((result) => result.data!.pending_games_updated),
    )
}

export function gameUpdates$(id: string, player: string): Observable<GameState> {
  return apolloClient
    .subscribe<{ game_updated: GameStateDTO }>({
      query: gql`
        subscription GameUpdated($id: ID!, $player: String!) {
          game_updated(id: $id, player: $player) {
            ...GameStateFields
          }
        }
        ${GAME_STATE}
      `,
      variables: { id, player },
      fetchPolicy: 'no-cache',
    })
    .pipe(
      map((result) => {
        if (result.error) throw result.error
        return result.data
      }),
      filter((data) => data != null),
      map((data) => toGameState(data.game_updated)),
    )
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.'
}
