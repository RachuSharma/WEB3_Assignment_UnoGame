import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Card } from '../../../FunctionalModel_Assignment4/src/model/card'

// This player's hand and the cards the server allows them to play now
type Cards = { cards: Card[]; playable: number[] }

const initialState: Cards = { cards: [], playable: [] }

const cardsSlice = createSlice({
  name: 'cards',
  initialState,
  reducers: {
    set(_state, action: PayloadAction<Cards>) {
      return action.payload
    },
    clear() {
      return initialState
    },
  },
})

export const cardsActions = cardsSlice.actions
export default cardsSlice.reducer
