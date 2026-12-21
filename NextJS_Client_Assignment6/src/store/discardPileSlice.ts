import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Card, Color } from '../../../FunctionalModel_Assignment4/src/model/card'

type DiscardPile = {
  topCard: Card | null
  // A wild card's chosen colour, otherwise the colour of the top card
  currentColor: Color | null
}

const initialState: DiscardPile = { topCard: null, currentColor: null }

const discardPileSlice = createSlice({
  name: 'discardPile',
  initialState,
  reducers: {
    set(_state, action: PayloadAction<DiscardPile>) {
      return action.payload
    },
    clear() {
      return initialState
    },
  },
})

export const discardPileActions = discardPileSlice.actions
export default discardPileSlice.reducer
