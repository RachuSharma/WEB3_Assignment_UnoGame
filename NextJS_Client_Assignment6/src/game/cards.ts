import {
  actionCard,
  cardNumbers,
  isColor,
  numberedCard,
  wildCard,
  type Card,
  type CardNumber,
} from '../../../FunctionalModel_Assignment4/src/model/card'
import type { GameState } from './types'

// Used on both the server (first render) and in the browser (updates)

export type CardDTO = { type: string; color: string | null; number: number | null }
export type GameStateDTO = Omit<GameState, 'hand' | 'discardTop'> & {
  hand: CardDTO[]
  discardTop: CardDTO | null
}

// Builds a card with the Assignment 4 (functional) model's constructors
export function toCard({ type, color, number }: CardDTO): Card {
  if (type === 'WILD' || type === 'WILD DRAW') return wildCard(type)
  if (!isColor(color)) throw new Error(`Invalid card color: ${color}`)
  if (type === 'SKIP' || type === 'REVERSE' || type === 'DRAW') return actionCard(type, color)
  if (type === 'NUMBERED' && cardNumbers.includes(number as CardNumber))
    return numberedCard(color, number as CardNumber)
  throw new Error(`Invalid card: ${type}`)
}

export function toGameState({ hand, discardTop, ...rest }: GameStateDTO): GameState {
  return {
    ...rest,
    hand: hand.map(toCard),
    discardTop: discardTop ? toCard(discardTop) : null,
  }
}

export const GAME_STATE_FIELDS = `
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
