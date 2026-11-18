import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

// The name of the player in turn, or null before the round starts and after it ends
const currentPlayerSlice = createSlice({
  name: 'currentPlayer',
  initialState: { currentPlayer: null as string | null },
  reducers: {
    set(state, action: PayloadAction<string | null>) {
      state.currentPlayer = action.payload
    },
    clear(state) {
      state.currentPlayer = null
    },
  },
})

export const currentPlayerActions = currentPlayerSlice.actions
export default currentPlayerSlice.reducer
