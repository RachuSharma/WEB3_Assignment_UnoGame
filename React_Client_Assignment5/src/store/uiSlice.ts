import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

// What the game screen shows besides the game itself
type Ui = {
  error: string
  notice: string
  // True while waiting for the server to answer an action
  busy: boolean
  // Index of the wild card waiting for a colour choice
  pendingWild: number | null
}

const initialState: Ui = { error: '', notice: '', busy: false, pendingWild: null }

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    startAction(state) {
      state.error = ''
      state.notice = ''
      state.busy = true
    },
    endAction(state) {
      state.busy = false
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload
    },
    setNotice(state, action: PayloadAction<string>) {
      state.notice = action.payload
    },
    setPendingWild(state, action: PayloadAction<number | null>) {
      state.pendingWild = action.payload
    },
    reset() {
      return initialState
    },
  },
})

export const uiActions = uiSlice.actions
export default uiSlice.reducer
