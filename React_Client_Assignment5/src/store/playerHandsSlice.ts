import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

// Everyone sees each player's card count, but only their own cards
export type PlayerHand = { name: string; cardCount: number }

const playerHandsSlice = createSlice({
  name: 'playerHands',
  initialState: { playerHands: [] as PlayerHand[] },
  reducers: {
    update(state, action: PayloadAction<PlayerHand[]>) {
      state.playerHands = action.payload
    },
    clear(state) {
      state.playerHands = []
    },
  },
})

export const playerHandsActions = playerHandsSlice.actions
export default playerHandsSlice.reducer
