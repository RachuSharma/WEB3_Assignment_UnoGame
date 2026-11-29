import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type OngoingGame = {
  id: string
  // Increases with every change on the server, so older updates can be ignored
  version: number
  pending: boolean
  numberOfPlayers: number
  direction: string | null
  drawPileSize: number
  winner: string | null
  events: string[]
}

// The game this player is in, as the server last described it
const ongoingGameSlice = createSlice({
  name: 'ongoingGame',
  initialState: { game: null as OngoingGame | null },
  reducers: {
    set(state, action: PayloadAction<OngoingGame>) {
      state.game = action.payload
    },
    clear(state) {
      state.game = null
    },
  },
})

export const ongoingGameActions = ongoingGameSlice.actions
export default ongoingGameSlice.reducer
