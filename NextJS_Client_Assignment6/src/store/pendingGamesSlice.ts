import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { PendingGame } from '../game/types'

// Games waiting for players, shown on the setup screen
const pendingGamesSlice = createSlice({
  name: 'pendingGames',
  initialState: { games: [] as PendingGame[] },
  reducers: {
    update(state, action: PayloadAction<PendingGame[]>) {
      state.games = action.payload
    },
  },
})

export const pendingGamesActions = pendingGamesSlice.actions
export default pendingGamesSlice.reducer
